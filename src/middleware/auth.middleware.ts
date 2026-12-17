import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../core/tokens';
import { AppError } from '../core/errors';

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ')
      ? header.slice(7)
      : req.cookies?.accessToken;
    if (!token)
      throw new AppError(401, 'Authentication required', 'UNAUTHENTICATED');
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      role: payload.role as never,
      email: payload.email,
    };
    next();
  } catch (error) {
    next(
      error instanceof AppError
        ? error
        : new AppError(401, 'Invalid or expired access token', 'INVALID_TOKEN'),
    );
  }
};

export const authorize =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role))
      return next(
        new AppError(
          403,
          'You do not have permission to perform this action',
          'FORBIDDEN',
        ),
      );
    next();
  };
