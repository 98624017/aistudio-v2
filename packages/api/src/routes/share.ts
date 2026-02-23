import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { getAuthMiddleware } from '../middleware';

const router = Router();
const requireAuth = getAuthMiddleware();

const createShareSchema = z.object({
  toolType: z.string().min(1).max(100),
  imageUrl: z.string().url().max(2048),
  userPrompt: z.string().max(5000).optional(),
  tags: z.array(z.string().max(100)).max(20).optional(),
});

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
    const parsed = createShareSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.issues.map((i) => i.message).join(', '),
      });
      return;
    }

    const user = await prisma.user.findUnique({ where: { auth0Id: req.auth!.sub } });
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const { toolType, imageUrl, userPrompt, tags } = parsed.data;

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
