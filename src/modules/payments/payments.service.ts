import axios from 'axios';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors';
import { env } from '../../config/env';
import { nanoid } from 'nanoid';
export const paymentsService = {
  async initialize(userId: string, bookingId: string, email: string) {
    if (!env.PAYSTACK_SECRET_KEY)
      throw new AppError(503, 'Payment provider is not configured');
    const booking = await prisma.booking.findFirst({
      where: {
        id: bookingId,
        customerId: userId,
        status: { in: ['REQUESTED', 'ACCEPTED'] },
        paymentStatus: 'PENDING',
      },
    });
    if (!booking) throw new AppError(404, 'Unpaid booking not found');
    const reference = `GNJ_${nanoid(20)}`;
    const amount = booking.agreedAmount + booking.platformFee;
    const response = await axios.post(
      `${env.PAYSTACK_BASE_URL}/transaction/initialize`,
      {
        email,
        amount: amount * 100,
        currency: 'NGN',
        reference,
        metadata: { bookingId, customerId: userId },
      },
      { headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` } },
    );
    await prisma.escrowPayment.create({
      data: {
        bookingId,
        providerReference: reference,
        amount,
        status: 'PENDING',
        metadata: response.data.data,
      },
    });
    return {
      authorizationUrl: response.data.data.authorization_url,
      reference,
      amount,
      currency: 'NGN',
    };
  },
  async verify(reference: string) {
    if (!env.PAYSTACK_SECRET_KEY)
      throw new AppError(503, 'Payment provider is not configured');
    const response = await axios.get(
      `${env.PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` } },
    );
    if (response.data.data.status !== 'success')
      throw new AppError(402, 'Payment has not been completed');
    const payment = await prisma.escrowPayment.findUnique({
      where: { providerReference: reference },
      include: { booking: true },
    });
    if (!payment) throw new AppError(404, 'Payment reference not found');
    if (response.data.data.amount !== payment.amount * 100)
      throw new AppError(400, 'Payment amount mismatch');
    await prisma.$transaction([
      prisma.escrowPayment.update({
        where: { id: payment.id },
        data: { status: 'HELD', authorizedAt: new Date() },
      }),
      prisma.booking.update({
        where: { id: payment.bookingId },
        data: { paymentStatus: 'HELD' },
      }),
    ]);
    return { verified: true, bookingId: payment.bookingId, status: 'HELD' };
  },
  async webhook(rawBody: Buffer, signature: string) {
    if (!env.PAYSTACK_WEBHOOK_SECRET)
      throw new AppError(503, 'Webhook is not configured');
    const digest = createHmac('sha512', env.PAYSTACK_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');
    const left = Buffer.from(digest);
    const right = Buffer.from(signature || '');
    if (left.length !== right.length || !timingSafeEqual(left, right))
      throw new AppError(401, 'Invalid webhook signature');
    const event = JSON.parse(rawBody.toString());
    if (event.event === 'charge.success' && event.data?.reference)
      return this.verify(event.data.reference);
    return { received: true };
  },
};
