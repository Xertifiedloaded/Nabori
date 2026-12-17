import { Response } from 'express';
import { env } from '../config/env';

export const success = (
  res: Response,
  data: unknown,
  message = 'Success',
  status = 200,
) => res.status(status).json({ success: true, message, data });
export const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'none' as const,
  domain: env.COOKIE_DOMAIN || undefined,
  path: '/api/v1/auth',
  maxAge: env.REFRESH_TOKEN_DAYS * 86400000,
});
