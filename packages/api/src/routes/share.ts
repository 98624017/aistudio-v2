import { Router, type Router as RouterType } from 'express';
import { prisma } from '../lib/prisma';
import { getAuthMiddleware } from '../middleware';

const router = Router();
const requireAuth = getAuthMiddleware();

/** GET /api/share/community — paginated community gallery */
router.get('/community', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const sort = req.query.sort === 'popular' ? 'viewCount' : 'createdAt';

    const [shares, total] = await Promise.all([
      prisma.share.findMany({
        where: { isPublic: true },
        orderBy: { [sort]: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          toolType: true,
          imageUrl: true,
          thumbnailUrl: true,
          userPrompt: true,
          viewCount: true,
          useCount: true,
          createdAt: true,
          user: { select: { name: true, avatarUrl: true } },
        },
      }),
      prisma.share.count({ where: { isPublic: true } }),
    ]);

    res.json({
      success: true,
      data: shares,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

/** POST /api/share — share a result to community */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { auth0Id: req.auth!.sub } });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const { toolType, imageUrl, userPrompt, tags } = req.body as {
      toolType: string;
      imageUrl: string;
      userPrompt?: string;
      tags?: string[];
    };

    const share = await prisma.share.create({
      data: {
        userId: user.id,
        toolType,
        imageUrl,
        userPrompt,
        tags: tags ?? [],
        isPublic: true,
      },
    });

    res.status(201).json({ success: true, data: share });
  } catch (err) {
    next(err);
  }
});

export const shareRouter: RouterType = router;
