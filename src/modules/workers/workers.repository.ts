import { Prisma } from '@prisma/client';
import { prisma } from '../../core/prisma';

export const workersRepository = {
  profile: (userId: string) =>
    prisma.user.findUnique({
      where: { id: userId },
      omit: { passwordHash: true, googleId: true },
      include: {
        workerProfile: true,
        reviewsReceived: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 20,
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
            booking: {
              include: {
                service: true,
              },
            },
          },
        },
      },
    }),

  list: (serviceId?: string) =>
    prisma.user.findMany({
      where: {
        role: 'WORKER',
        status: 'ACTIVE',
        workerProfile: {
          status: 'APPROVED',
          available: true,
          ...(serviceId
            ? {
                serviceIds: {
                  has: serviceId,
                },
              }
            : {}),
        },
      },
      omit: { passwordHash: true, googleId: true },
      include: {
        workerProfile: true,
      },
      take: 500,
    }),

  updateProfile: (
    userId: string,
    data: Prisma.WorkerProfileUncheckedUpdateInput,
  ) =>
    prisma.workerProfile.upsert({
      where: { userId },
      create: {
        ...(data as Prisma.WorkerProfileUncheckedCreateInput),
        userId,
      },
      update: data,
    }),
};
