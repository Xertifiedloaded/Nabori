import { Router } from 'express';
import { bookingsController } from './bookings.controller';
import { authenticate } from '../../middleware/auth.middleware';
const router = Router();
router.use(authenticate);
router.post('/', bookingsController.create);
router.get('/', bookingsController.list);
router.post('/:id/actions', bookingsController.action);
export default router;
