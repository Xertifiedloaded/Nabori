import { Request, Response } from 'express';
import { usersService } from './users.service';
import { success } from '../../core/http';
import { z } from 'zod';

// Whitelists: unknown keys such as role or status are stripped
const profileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string(),
  bio: z.string(),
  city: z.string(),
  state: z.string(),
  address: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  avatarUrl: z.string().url(),
}).partial();
const bankSchema = z.object({
  bankCode: z.string(),
  bankName: z.string(),
  accountNumber: z.string(),
  accountName: z.string(),
});
export const usersController = {
  me: async (req: Request, res: Response) =>
    success(res, await usersService.me(req.user!.id)),
  update: async (req: Request, res: Response) =>
    success(res, await usersService.update(req.user!.id, profileSchema.parse(req.body))),
  addBank: async (req: Request, res: Response) =>
    success(
      res,
      await usersService.addBankAccount(req.user!.id, bankSchema.parse(req.body)),
      'Bank account saved',
      201,
    ),
  banks: async (req: Request, res: Response) =>
    success(res, await usersService.listBanks(req.user!.id)),
  deleteBank: async (req: Request, res: Response) =>
    success(
      res,
      await usersService.deleteBankAccount(req.user!.id, req.params.id as string),
    ),
};
