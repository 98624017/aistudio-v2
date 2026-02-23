import { Router, type Router as RouterType } from "express";
import { prisma } from "../lib/prisma";
import { getAuthMiddleware } from "../middleware";

const router = Router();
const requireAuth = getAuthMiddleware();

/** Helper to find user by auth0Id */
async function findUserByAuth0Id(auth0Id: string) {
  return prisma.user.findUnique({ where: { auth0Id } });
}

/** GET /api/aitools/tasks/summary — counts by status for current user */
router.get("/summary", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserByAuth0Id(req.auth!.sub);
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    const [pending, processing, success, failed] = await Promise.all([
      prisma.task.count({ where: { userId: user.id, status: "PENDING" } }),
      prisma.task.count({ where: { userId: user.id, status: "PROCESSING" } }),
      prisma.task.count({ where: { userId: user.id, status: "SUCCESS" } }),
      prisma.task.count({ where: { userId: user.id, status: "FAILED" } }),
    ]);

    res.json({
      success: true,
      data: {
        pending,
        processing,
        success,
        failed,
        total: pending + processing + success + failed,
      },
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/aitools/tasks/history — paginated task history with optional status filter */
router.get("/history", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserByAuth0Id(req.auth!.sub);
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const statusFilter = req.query.status as string | undefined;
    const where: Record<string, unknown> = { userId: user.id };
    if (
      statusFilter &&
      ["PENDING", "PROCESSING", "SUCCESS", "FAILED"].includes(statusFilter)
    ) {
      where.status = statusFilter;
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where: where as any,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          toolType: true,
          feature: true,
          status: true,
          progress: true,
          result: true,
          error: true,
          creditsCost: true,
          createdAt: true,
          completedAt: true,
        },
      }),
      prisma.task.count({ where: where as any }),
    ]);

    res.json({
      success: true,
      data: tasks,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/aitools/tasks/:taskId — single task status (for polling) */
router.get("/:taskId", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserByAuth0Id(req.auth!.sub);
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    const task = await prisma.task.findFirst({
      where: { id: req.params.taskId, userId: user.id } as any,
    });

    if (!task) {
      res.status(404).json({ success: false, error: "Task not found" });
      return;
    }

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

export const tasksRouter: RouterType = router;
