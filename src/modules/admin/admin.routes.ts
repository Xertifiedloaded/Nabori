import { Router } from 'express';
import { prisma } from '../../core/prisma';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { success } from '../../core/http';
import { AppError } from '../../core/errors';
const router = Router();
router.use(authenticate, authorize('ADMIN'));
router.get('/overview', async (_req, res) =>
  success(res, {
    users: await prisma.user.count(),
    customers: await prisma.user.count({ where: { role: 'CUSTOMER' } }),
    workers: await prisma.user.count({ where: { role: 'WORKER' } }),
    pendingWorkers: await prisma.workerProfile.count({
      where: { status: 'PENDING_APPROVAL' },
    }),
    bookings: await prisma.booking.count(),
    disputes: await prisma.booking.count({ where: { status: 'DISPUTED' } }),
    paymentsHeld: await prisma.escrowPayment.count({
      where: { status: 'HELD' },
    }),
  }),
);
router.get('/workers/pending', async (_req, res) =>
  success(
    res,
    await prisma.workerProfile.findMany({
      where: { status: 'PENDING_APPROVAL' },
      include: { user: true },
    }),
  ),
);
router.patch('/workers/:id/approval', async (req, res) => {
  const status = req.body.status;
  if (!['APPROVED', 'REJECTED'].includes(status))
    throw new AppError(422, 'Invalid approval status');
  return success(
    res,
    await prisma.workerProfile.update({
      where: { userId: req.params.id },
      data: { status },
    }),
  );
});
router.patch('/users/:id/status', async (req, res) => {
  if (!['ACTIVE', 'SUSPENDED'].includes(req.body.status))
    throw new AppError(422, 'Invalid account status');
  return success(
    res,
    await prisma.user.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    }),
  );
});
router.get('/disputes', async (_req, res) =>
  success(
    res,
    await prisma.booking.findMany({
      where: { status: 'DISPUTED' },
      include: { customer: true, worker: true, service: true, payment: true },
    }),
  ),
);
router.post('/bookings/:id/resolve-dispute', async (req, res) => {
  const { resolution } = req.body;
  if (!['RELEASE', 'REFUND'].includes(resolution))
    throw new AppError(422, 'Resolution must be RELEASE or REFUND');
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
  });
  if (!booking || booking.status !== 'DISPUTED')
    throw new AppError(404, 'Disputed booking not found');
  const paymentStatus =
    resolution === 'RELEASE' ? 'RELEASE_PENDING' : 'REFUNDED';
  await prisma.$transaction([
    prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: resolution === 'RELEASE' ? 'COMPLETED' : 'CANCELLED',
        paymentStatus,
      },
    }),
    prisma.escrowPayment.updateMany({
      where: { bookingId: booking.id },
      data: { status: paymentStatus },
    }),
  ]);
  return success(res, { resolved: true, resolution });
});
router.get('/bookings', async (req, res) =>
  success(
    res,
    await prisma.booking.findMany({
      where: req.query.status ? { status: req.query.status as never } : {},
      include: { customer: true, worker: true, service: true, payment: true },
      orderBy: { createdAt: 'desc' },
    }),
  ),
);
export default router;
