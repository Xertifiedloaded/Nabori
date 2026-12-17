import { Request, Response } from 'express';
import { servicesService } from './services.service';
import { success } from '../../core/http';
export const servicesController = {
  list: async (_req: Request, res: Response) =>
    success(res, await servicesService.list()),
  get: async (req: Request, res: Response) =>
    success(res, await servicesService.get(req.params.slug as string)),
  workers: async (req: Request, res: Response) =>
    success(res, await servicesService.workers(req.params.slug as string)),
  create: async (req: Request, res: Response) =>
    success(
      res,
      await servicesService.create(req.body),
      'Service created',
      201,
    ),
  update: async (req: Request, res: Response) =>
    success(res, await servicesService.update(req.params.id as string, req.body)),
};
