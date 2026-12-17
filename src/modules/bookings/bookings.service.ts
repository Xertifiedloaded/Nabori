import { BookingStatus, PaymentStatus } from '@prisma/client';
import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors';
import { nanoid } from 'nanoid';
import { env } from '../../config/env';
export const bookingsService = {
  async create(
    customerId: string,
    data: {
      workerId: string;
      serviceId: string;
      description: string;
      scheduledAt?: string;
      agreedAmount: number;
      latitude: number;
      longitude: number;
      address: string;
    },
  ) {
    if (data.agreedAmount <= 0)
      throw new AppError(422, 'Agreed amount must be greater than zero');
    const worker = await prisma.user.findFirst({
      where: {
        id: data.workerId,
        role: 'WORKER',
        workerProfile: {
          status: 'APPROVED',
          available: true,
          serviceIds: { has: data.serviceId },
        },
      },
    });
    if (!worker)
      throw new AppError(404, 'Available worker not found for this service');
    const service = await prisma.serviceCategory.findFirst({
      where: { id: data.serviceId, active: true },
    });
    if (!service) throw new AppError(404, 'Service not found');
    const platformFee = Math.round(
      (data.agreedAmount * env.PLATFORM_FEE_PERCENT) / 100,
    );
    return prisma.booking.create({
      data: {
        reference: `GNJ-${nanoid(12).toUpperCase()}`,
        customerId,
        workerId: data.workerId,
        serviceId: data.serviceId,
        description: data.description,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
        agreedAmount: data.agreedAmount,
        platformFee,
        location: {
          latitude: data.latitude,
          longitude: data.longitude,
          address: data.address,
        },
      },
    });
  },
  async list(userId: string, role: string) {
    return prisma.booking.findMany({
      where:
        role === 'ADMIN'
          ? {}
          : role === 'WORKER'
            ? { workerId: userId }
            : { customerId: userId },
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            averageRating: true,
            ratingCount: true,
          },
        },
        worker: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            averageRating: true,
            ratingCount: true,
          },
        },
        service: true,
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  },
  async transition(
    userId: string,
    role: string,
    id: string,
    action: string,
    reason?: string,
  ) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { payment: true },
    });
    if (!booking) throw new AppError(404, 'Booking not found');
    const isCustomer = booking.customerId === userId;
    const isWorker = booking.workerId === userId;
    if (role !== 'ADMIN' && !isCustomer && !isWorker)
      throw new AppError(403, 'Booking access denied');
    let data: {
      status?: BookingStatus;
      paymentStatus?: PaymentStatus;
      workerCompletedAt?: Date;
      customerConfirmedAt?: Date;
      disputeReason?: string;
    } = {};
    if (action === 'accept' && isWorker && booking.status === 'REQUESTED')
      data.status = 'ACCEPTED';
    else if (action === 'start' && isWorker && booking.status === 'ACCEPTED')
      data.status = 'IN_PROGRESS';
    else if (
      action === 'complete' &&
      isWorker &&
      booking.status === 'IN_PROGRESS'
    ) {
      data.status = 'WORKER_COMPLETED';
      data.workerCompletedAt = new Date();
    } else if (
      action === 'confirm' &&
      isCustomer &&
      booking.status === 'WORKER_COMPLETED' &&
      booking.paymentStatus === 'HELD'
    ) {
      data.status = 'COMPLETED';
      data.paymentStatus = 'RELEASE_PENDING';
      data.customerConfirmedAt = new Date();
    } else if (
      action === 'dispute' &&
      isCustomer &&
      ['WORKER_COMPLETED', 'IN_PROGRESS'].includes(booking.status)
    ) {
      data.status = 'DISPUTED';
      data.disputeReason = reason || 'Customer raised a dispute';
    } else if (
      action === 'cancel' &&
      (isCustomer || isWorker) &&
      ['REQUESTED', 'ACCEPTED'].includes(booking.status)
    )
      data.status = 'CANCELLED';
    else
      throw new AppError(
        409,
        'This booking action is not allowed in its current state',
      );
    const updated = await prisma.booking.update({
      where: { id },
      data,
      include: { payment: true, service: true },
    });
    if (action === 'confirm')
      await prisma.escrowPayment.updateMany({
        where: { bookingId: id },
        data: { status: 'RELEASE_PENDING' },
      });
    return updated;
  },
};
