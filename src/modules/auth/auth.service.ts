import { OtpPurpose, Role } from '@prisma/client';
import { authRepository } from './auth.repository';
import { AppError } from '../../core/errors';
import {
  createOtp,
  createOpaqueToken,
  hashPassword,
  hashSecret,
  safeCompare,
  verifyPassword,
} from '../../core/crypto';
import { env } from '../../config/env';
import { sendOtpEmail } from '../../core/mailer';
import { signAccessToken } from '../../core/tokens';
import { prisma } from '../../core/prisma';

const issueOtp = async (userId: string, email: string, purpose: OtpPurpose) => {
  const code = createOtp();
  await authRepository.createOtp({
    userId,
    codeHash: hashSecret(code),
    purpose,
    expiresAt: new Date(Date.now() + env.OTP_TTL_MINUTES * 60000),
  });
  await sendOtpEmail(email, code, purpose.toLowerCase());
};
const issueSession = async (user: {
  id: string;
  email: string;
  role: Role;
}) => {
  const refresh = createOpaqueToken();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashSecret(refresh),
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86400000),
    },
  });
  return {
    accessToken: signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    }),
    refreshToken: refresh,
    user,
  };
};

export const authService = {
  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role: 'CUSTOMER' | 'WORKER';
  }) {
    if (await authRepository.findByEmail(input.email))
      throw new AppError(409, 'Email is already registered', 'EMAIL_EXISTS');
    const user = await authRepository.createUser({
      ...input,
      passwordHash: await hashPassword(input.password),
      role: input.role,
    });
    if (input.role === 'WORKER')
      await prisma.workerProfile.create({ data: { userId: user.id } });
    await issueOtp(user.id, user.email, 'VERIFY_EMAIL');
    return {
      user: { id: user.id, email: user.email, role: user.role },
      verificationRequired: true,
    };
  },
  async login(email: string, password: string) {
    const user = await authRepository.findByEmail(email);
    if (
      !user?.passwordHash ||
      !(await verifyPassword(user.passwordHash, password))
    )
      throw new AppError(
        401,
        'Invalid email or password',
        'INVALID_CREDENTIALS',
      );
    if (user.status !== 'ACTIVE')
      throw new AppError(403, 'Account is not active', 'ACCOUNT_INACTIVE');
    if (!user.emailVerified) {
      await issueOtp(user.id, user.email, 'VERIFY_EMAIL');
      throw new AppError(
        403,
        'Verify your email before signing in',
        'EMAIL_NOT_VERIFIED',
      );
    }
    return issueSession(user);
  },
  async verifyOtp(email: string, code: string, purpose: OtpPurpose) {
    const user = await authRepository.findByEmail(email);
    if (!user) throw new AppError(400, 'Invalid or expired code');
    const otp = await authRepository.latestOtp(user.id, purpose);
    if (
      !otp ||
      otp.expiresAt < new Date() ||
      otp.attempts >= env.OTP_MAX_ATTEMPTS ||
      !safeCompare(otp.codeHash, hashSecret(code))
    ) {
      if (otp)
        await authRepository.updateOtp(otp.id, { attempts: { increment: 1 } });
      throw new AppError(400, 'Invalid or expired code', 'INVALID_OTP');
    }
    await authRepository.updateOtp(otp.id, { consumedAt: new Date() });
    if (purpose === 'VERIFY_EMAIL')
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true },
      });
    if (purpose === 'LOGIN') return issueSession(user);
    return { verified: true };
  },
  async forgotPassword(email: string) {
    const user = await authRepository.findByEmail(email);
    if (user) await issueOtp(user.id, user.email, 'RESET_PASSWORD');
    return { message: 'If the account exists, a reset code has been sent' };
  },
  async resetPassword(email: string, code: string, password: string) {
    await this.verifyOtp(email, code, 'RESET_PASSWORD');
    const user = await authRepository.findByEmail(email);
    if (!user) throw new AppError(400, 'Invalid reset request');
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(password) },
      }),
      prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
    return { reset: true };
  },
  async loginWithOAuth(user: { id: string; email: string; role: Role }) {
    if (user.role === 'WORKER') {
      const profile = await prisma.workerProfile.findUnique({
        where: { userId: user.id },
      });
      if (!profile)
        await prisma.workerProfile.create({ data: { userId: user.id } });
    }
    return issueSession(user);
  },
  async refresh(refreshToken: string) {
    const tokenHash = hashSecret(refreshToken);
    const stored = await prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!stored || stored.user.status !== 'ACTIVE')
      throw new AppError(401, 'Refresh token is invalid or expired');
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    return issueSession(stored.user);
  },
  async logout(refreshToken?: string) {
    if (refreshToken)
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashSecret(refreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    return { loggedOut: true };
  },
};
