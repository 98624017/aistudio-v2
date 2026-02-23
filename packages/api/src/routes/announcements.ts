import { Router, type Router as RouterType } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

/** GET /api/announcements/active — returns currently active announcements */
router.get("/active", async (_req, res, next) => {
  try {
    const now = new Date();
    const announcements = await prisma.announcement.findMany({
      where: {
        isActive: true,
        startAt: { lte: now },
        OR: [{ endAt: null }, { endAt: { gte: now } }],
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: announcements });
  } catch (err) {
    next(err);
  }
});

export const announcementsRouter: RouterType = router;
