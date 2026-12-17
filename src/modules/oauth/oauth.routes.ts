import { Router } from 'express';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../core/prisma';
import { env } from '../../config/env';
import { AppError } from '../../core/errors';
import { authService } from '../auth/auth.service';
import { success } from '../../core/http';
const router = Router();
const client = new OAuth2Client(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
  env.GOOGLE_CALLBACK_URL,
);
router.get('/google', (_req, res) => {
  if (!env.GOOGLE_CLIENT_ID)
    throw new AppError(503, 'Google OAuth is not configured');
  res.redirect(
    client.generateAuthUrl({
      scope: ['openid', 'email', 'profile'],
      access_type: 'offline',
    }),
  );
});
router.get('/google/callback', async (req, res) => {
  const code = String(req.query.code || '');
  if (!code) throw new AppError(400, 'Google authorization code is missing');
  const { tokens } = await client.getToken(code);
  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token!,
    audience: env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email || !payload.email_verified)
    throw new AppError(401, 'Google account email is not verified');
  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId: payload.sub }, { email: payload.email }] },
  });
  if (!user)
    user = await prisma.user.create({
      data: {
        email: payload.email,
        googleId: payload.sub,
        emailVerified: true,
        firstName: payload.given_name || 'New',
        lastName: payload.family_name || 'User',
        avatarUrl: payload.picture,
      },
    });
  else if (!user.googleId)
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: payload.sub, emailVerified: true },
    });
  const session = await authService.loginWithOAuth(user);
  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'none',
    path: '/api/v1/auth',
    maxAge: env.REFRESH_TOKEN_DAYS * 86400000,
  });
  return res.redirect(
    `${env.WEB_ORIGIN}/oauth/success#access_token=${encodeURIComponent(session.accessToken)}`,
  );
});
router.post('/google/mobile', async (req, res) => {
  const ticket = await client.verifyIdToken({
    idToken: req.body.idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email || !payload.email_verified)
    throw new AppError(401, 'Google account email is not verified');
  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId: payload.sub }, { email: payload.email }] },
  });
  if (!user)
    user = await prisma.user.create({
      data: {
        email: payload.email,
        googleId: payload.sub,
        emailVerified: true,
        firstName: payload.given_name || 'New',
        lastName: payload.family_name || 'User',
        avatarUrl: payload.picture,
      },
    });
  else if (!user.googleId)
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: payload.sub, emailVerified: true },
    });
  const session = await authService.loginWithOAuth(user);
  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'none',
    path: '/api/v1/auth',
    maxAge: env.REFRESH_TOKEN_DAYS * 86400000,
  });
  return success(res, {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    user: { id: user.id, email: user.email, role: user.role },
  });
});
export default router;
