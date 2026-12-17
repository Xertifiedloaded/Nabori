import { Router } from 'express';
import { authController } from './auth.controller';
import { validate } from '../../middleware/validate.middleware';
import {
  registerSchema,
  loginSchema,
  otpSchema,
  forgotSchema,
  resetSchema,
} from './auth.dto';
import rateLimit from 'express-rate-limit';
const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  authController.register,
);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post(
  '/verify-otp',
  authLimiter,
  validate(otpSchema),
  authController.verifyOtp,
);
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotSchema),
  authController.forgotPassword,
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetSchema),
  authController.resetPassword,
);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
export default router;
