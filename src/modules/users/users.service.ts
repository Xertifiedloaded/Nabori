import { prisma } from '../../core/prisma';
import { AppError } from '../../core/errors';

export const usersService = {
  async me(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        workerProfile: true,
        bankAccounts: {
          select: {
            id: true,
            bankCode: true,
            bankName: true,
            accountName: true,
            accountNumber: true,
            isDefault: true,
            verifiedAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const { passwordHash, googleId, ...safe } = user;

    return safe;
  },

  update: (
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      bio?: string;
      city?: string;
      state?: string;
      address?: string;
      latitude?: number;
      longitude?: number;
      avatarUrl?: string;
    },
  ) => {
    const { latitude, longitude, ...rest } = data;

    return prisma.user.update({
      where: { id },
      data: {
        ...rest,
        ...(latitude !== undefined && longitude !== undefined
          ? {
              location: {
                latitude,
                longitude,
              },
            }
          : {}),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        bio: true,
        city: true,
        state: true,
        address: true,
        location: true,
        avatarUrl: true,
        averageRating: true,
        ratingCount: true,
      },
    });
  },

  async addBankAccount(
    userId: string,
    data: {
      bankCode: string;
      bankName: string;
      accountNumber: string;
      accountName: string;
    },
  ) {
    if (!/^\d{10}$/.test(data.accountNumber)) {
      throw new AppError(422, 'Account number must contain 10 digits');
    }

    const accountCount = await prisma.bankAccount.count({
      where: { userId },
    });

    return prisma.bankAccount.create({
      data: {
        userId,
        ...data,
        isDefault: accountCount === 0,
      },
    });
  },

  async listBanks(userId: string) {
    return prisma.bankAccount.findMany({
      where: { userId },
      select: {
        id: true,
        bankCode: true,
        bankName: true,
        accountName: true,
        accountNumber: true,
        isDefault: true,
        verifiedAt: true,
      },
    });
  },

  async deleteBankAccount(userId: string, id: string) {
    const account = await prisma.bankAccount.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!account) {
      throw new AppError(404, 'Bank account not found');
    }

    await prisma.bankAccount.delete({
      where: { id },
    });

    return { deleted: true };
  },
};
