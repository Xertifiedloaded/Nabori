import { Router } from 'express';
import { paymentsController } from './payments.controller';
import { authenticate } from '../../middleware/auth.middleware';
const router = Router();
router.post('/webhook/paystack', paymentsController.webhook);
router.post('/initialize', authenticate, paymentsController.initialize);
router.get('/verify/:reference', authenticate, paymentsController.verify);
export default router;
