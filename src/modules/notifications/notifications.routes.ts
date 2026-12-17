import { Router } from 'express';
import { prisma } from '../../core/prisma';
import { authenticate } from '../../middleware/auth.middleware';
import { success } from '../../core/http';
const router = Router();
router.use(authenticate);
router.get('/', async (req, res) =>
  success(
    res,
    await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ),
);
router.patch('/:id/read', async (req, res) =>
  success(
    res,
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.id },
      data: { readAt: new Date() },
    }),
  ),
);
export default router;
