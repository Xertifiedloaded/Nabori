import { Request, Response } from 'express';
import { workersService } from './workers.service';
import { success } from '../../core/http';
import { z } from 'zod';

// Whitelist: a worker must not be able to set their own status
const workerSchema = z.object({
  headline: z.string(),
  yearsExperience: z.number().int().min(0),
  serviceIds: z.array(z.string()),
  portfolio: z.array(z.string()),
  hourlyRate: z.number().int().min(0),
  available: z.boolean(),
  serviceAreaKm: z.number().int().positive(),
  latitude: z.number(),
  longitude: z.number(),
  city: z.string(),
  state: z.string(),
}).partial();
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
    success(res, await workersService.profile(req.params.id as string)),
  update: async (req: Request, res: Response) =>
    success(res, await workersService.update(req.user!.id, workerSchema.parse(req.body))),
};
