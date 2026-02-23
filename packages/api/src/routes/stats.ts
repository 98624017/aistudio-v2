import { Router, type Router as RouterType } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

/** GET /api/stats — public platform statistics */
router.get('/', async (_req, res, next) => {
  try {
    const [totalUsers, totalTasks, totalShares] = await Promise.all([
      prisma.user.count(),
      prisma.task.count({ where: { status: 'SUCCESS' } }),
      prisma.share.count({ where: { isPublic: true } }),
    ]);

    res.json({
      success: true,
      data: { totalUsers, totalTasks, totalShares },
    });
  } catch (err) {
    next(err);
  }
});

export const statsRouter: RouterType = router;
