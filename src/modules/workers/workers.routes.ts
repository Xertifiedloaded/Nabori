import { Router } from 'express';
import { workersController } from './workers.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';
const router = Router();
router.get('/', workersController.list);
router.get('/:id', workersController.profile);
router.patch(
  '/me/profile',
  authenticate,
  authorize('WORKER'),
  workersController.update,
);
export default router;
