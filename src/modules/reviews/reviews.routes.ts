import { Router } from 'express';
import { reviewsController } from './reviews.controller';
import { authenticate } from '../../middleware/auth.middleware';
const router = Router();
router.get('/users/:userId', reviewsController.list);
router.post('/', authenticate, reviewsController.create);
export default router;
