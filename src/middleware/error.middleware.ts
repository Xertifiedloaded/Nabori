import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../core/errors';

export const notFound = (_req: Request, _res: Response, next: NextFunction) =>
  next(new AppError(404, 'Route not found', 'NOT_FOUND'));
export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (error instanceof ZodError)
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: error.issues,
    });
  const known =
    error instanceof AppError
      ? error
      : new AppError(500, 'Internal server error', 'INTERNAL_ERROR');
  if (known.statusCode >= 500) console.error(error);
  return res
    .status(known.statusCode)
    .json({ success: false, message: known.message, code: known.code });
};
