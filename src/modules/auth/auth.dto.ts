import { z } from 'zod';
export const registerSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(10),
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    phone: z.string().optional(),
    role: z.enum(['CUSTOMER', 'WORKER']).default('CUSTOMER'),
  }),
});
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(1),
  }),
});
export const otpSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    code: z.string().length(6),
    purpose: z.enum(['VERIFY_EMAIL', 'RESET_PASSWORD', 'LOGIN']),
  }),
});
export const forgotSchema = z.object({
  body: z.object({ email: z.string().email().toLowerCase() }),
});
export const resetSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    code: z.string().length(6),
    password: z.string().min(10),
  }),
});
