import { Request, Response } from 'express';
import { workersService } from './workers.service';
import { success } from '../../core/http';
export const workersController = {
  list: async (req: Request, res: Response) =>
    success(
      res,
      await workersService.list({
        serviceId: req.query.serviceId as string,
        latitude: req.query.latitude ? Number(req.query.latitude) : undefined,
        longitude: req.query.longitude
          ? Number(req.query.longitude)
          : undefined,
        radiusKm: req.query.radiusKm ? Number(req.query.radiusKm) : undefined,
      }),
    ),
  profile: async (req: Request, res: Response) =>
    success(res, await workersService.profile(req.params.id)),
  update: async (req: Request, res: Response) =>
    success(res, await workersService.update(req.user!.id, req.body)),
};
