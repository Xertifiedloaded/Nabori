import { Request, Response } from 'express';
import { paymentsService } from './payments.service';
import { success } from '../../core/http';
export const paymentsController = {
  initialize: async (req: Request, res: Response) =>
    success(
      res,
      await paymentsService.initialize(
        req.user!.id,
        req.body.bookingId,
        req.user!.email,
      ),
      'Payment initialized',
      201,
    ),
  verify: async (req: Request, res: Response) =>
    success(res, await paymentsService.verify(req.params.reference as string)),
  webhook: async (req: Request, res: Response) =>
    success(
      res,
      await paymentsService.webhook(
        (req as Request & { rawBody?: Buffer }).rawBody ||
          Buffer.from(JSON.stringify(req.body)),
        req.headers['x-paystack-signature'] as string,
      ),
    ),
};
