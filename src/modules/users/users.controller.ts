import { Request, Response } from 'express';
import { usersService } from './users.service';
import { success } from '../../core/http';
export const usersController = {
  me: async (req: Request, res: Response) =>
    success(res, await usersService.me(req.user!.id)),
  update: async (req: Request, res: Response) =>
    success(res, await usersService.update(req.user!.id, req.body)),
  addBank: async (req: Request, res: Response) =>
    success(
      res,
      await usersService.addBankAccount(req.user!.id, req.body),
      'Bank account saved',
      201,
    ),
  banks: async (req: Request, res: Response) =>
    success(res, await usersService.listBanks(req.user!.id)),
  deleteBank: async (req: Request, res: Response) =>
    success(
      res,
      await usersService.deleteBankAccount(req.user!.id, req.params.id),
    ),
};
