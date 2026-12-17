import { Request, Response } from 'express';
import { reviewsService } from './reviews.service';
import { success } from '../../core/http';
export const reviewsController = {
  create: async (req: Request, res: Response) =>
    success(
      res,
      await reviewsService.create(req.user!.id, req.body),
      'Review submitted',
      201,
    ),
  list: async (req: Request, res: Response) =>
    success(res, await reviewsService.list(req.params.userId as string)),
};
