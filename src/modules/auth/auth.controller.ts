import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { success, refreshCookieOptions } from '../../core/http';
import { env } from '../../config/env';
import { AppError } from '../../core/errors';
const setSession = (
  res: Response,
  session: { accessToken: string; refreshToken: string; user: unknown },
) => {
  res.cookie('refreshToken', session.refreshToken, refreshCookieOptions());
  res.cookie('accessToken', session.accessToken, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'none',
    maxAge: 15 * 60 * 1000,
  });
  return success(res, { accessToken: session.accessToken, user: session.user });
};
export const authController = {
  register: async (req: Request, res: Response) =>
    success(
      res,
      await authService.register(req.body),
      'Account created. Verify your email to continue.',
      201,
    ),
  login: async (req: Request, res: Response) =>
    setSession(res, await authService.login(req.body.email, req.body.password)),
  verifyOtp: async (req: Request, res: Response) => {
    const result = await authService.verifyOtp(
      req.body.email,
      req.body.code,
      req.body.purpose,
    );
    if ('accessToken' in result) return setSession(res, result);
    return success(res, result, 'Verification successful');
  },
  forgotPassword: async (req: Request, res: Response) =>
    success(res, await authService.forgotPassword(req.body.email)),
  resetPassword: async (req: Request, res: Response) =>
    success(
      res,
      await authService.resetPassword(
        req.body.email,
        req.body.code,
        req.body.password,
      ),
    ),
  refresh: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) throw new AppError(401, 'Refresh token required');
      return setSession(res, await authService.refresh(token));
    } catch (error) {
      next(error);
    }
  },
  logout: async (req: Request, res: Response) => {
    await authService.logout(
      req.cookies?.refreshToken || req.body?.refreshToken,
    );
    res.clearCookie('refreshToken', refreshCookieOptions());
    res.clearCookie('accessToken');
    return success(res, { loggedOut: true });
  },
};
