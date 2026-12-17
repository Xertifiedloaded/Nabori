import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors';
export const reviewsService = {
  async create(
    authorId: string,
    data: {
      bookingId: string;
      rating: number;
      comment: string;
      target: 'CUSTOMER' | 'WORKER';
    },
  ) {
    if (data.rating < 1 || data.rating > 5)
      throw new AppError(422, 'Rating must be between 1 and 5');
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
    });
    if (!booking || booking.status !== 'COMPLETED')
      throw new AppError(
        409,
        'Reviews are available after a completed booking',
      );
    const subjectId =
      data.target === 'WORKER' ? booking.workerId : booking.customerId;
    if (
      authorId === subjectId ||
      ![booking.customerId, booking.workerId].includes(authorId)
    )
      throw new AppError(
        403,
        'Only the other booking participant can review this profile',
      );
    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        authorId,
        subjectId,
        target: data.target,
        rating: data.rating,
        comment: data.comment,
      },
    });
    const aggregate = await prisma.review.aggregate({
      where: { subjectId },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.user.update({
      where: { id: subjectId },
      data: {
        averageRating: aggregate._avg.rating ?? 0,
        ratingCount: aggregate._count,
      },
    });
    return review;
  },
  list: (userId: string) =>
    prisma.review.findMany({
      where: { subjectId: userId },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            averageRating: true,
          },
        },
        booking: { include: { service: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
};
