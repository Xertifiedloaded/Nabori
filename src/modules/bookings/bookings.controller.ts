import { Request, Response } from 'express';
import { bookingsService } from './bookings.service';
import { success } from '../../core/http';
export const bookingsController = {
  create: async (req: Request, res: Response) =>
    success(
      res,
      await bookingsService.create(req.user!.id, req.body),
      'Booking request created',
      201,
    ),
  list: async (req: Request, res: Response) =>
    success(res, await bookingsService.list(req.user!.id, req.user!.role)),
  action: async (req: Request, res: Response) =>
    success(
      res,
      await bookingsService.transition(
        req.user!.id,
        req.user!.role,
        req.params.id as string,
        req.body.action,
        req.body.reason,
      ),
    ),
};
