import { Router } from 'express';
import { servicesController } from './services.controller';
import { authenticate, authorize } from '../../middleware/auth.middleware';
const router = Router();
router.get('/', servicesController.list);
router.get('/:slug/workers', servicesController.workers);
router.get('/:slug', servicesController.get);
router.post('/', authenticate, authorize('ADMIN'), servicesController.create);
router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  servicesController.update,
);
export default router;
