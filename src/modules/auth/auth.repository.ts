import { OtpPurpose, Prisma } from '@prisma/client';
import { prisma } from '../../core/prisma';
export const authRepository = {
  findByEmail: (email: string) => prisma.user.findUnique({ where: { email } }),
  createUser: (data: Prisma.UserCreateInput) => prisma.user.create({ data }),
  createOtp: (data: {
    userId: string;
    codeHash: string;
    purpose: OtpPurpose;
    expiresAt: Date;
  }) => prisma.otpCode.create({ data }),
  latestOtp: (userId: string, purpose: OtpPurpose) =>
    prisma.otpCode.findFirst({
      where: { userId, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    }),
  updateOtp: (id: string, data: Prisma.OtpCodeUpdateInput) =>
    prisma.otpCode.update({ where: { id }, data }),
};
