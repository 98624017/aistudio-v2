import { Router, type Router as RouterType } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { getAuthMiddleware } from "../middleware";
import { addCredits } from "../services/credits";

const router = Router();
const requireAuth = getAuthMiddleware();

/** Helper to find user by auth0Id */
async function findUserByAuth0Id(auth0Id: string) {
  return prisma.user.findUnique({ where: { auth0Id } });
}

/** GET /api/credits/balance */
router.get("/balance", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserByAuth0Id(req.auth!.sub);
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }
    res.json({ success: true, data: { credits: user.credits } });
  } catch (err) {
    next(err);
  }
});

/** GET /api/credits/transactions */
router.get("/transactions", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserByAuth0Id(req.auth!.sub);
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.transaction.count({
        where: { userId: user.id },
      }),
    ]);

    res.json({
      success: true,
      data: transactions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
});

const mockPurchaseSchema = z.object({
  amount: z.number().int().positive().max(10000),
});

/** POST /api/credits/mock-purchase — development/test only */
router.post("/mock-purchase", requireAuth, async (req, res, next) => {
  // Block this endpoint in production — it grants free credits without payment
  if (process.env.NODE_ENV === "production") {
    res.status(404).json({ success: false, error: "Not found" });
    return;
  }

  try {
    const parsed = mockPurchaseSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.issues.map((i) => i.message).join(", "),
      });
      return;
    }

    const user = await findUserByAuth0Id(req.auth!.sub);
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    const result = await addCredits(
      user.id,
      parsed.data.amount,
      `Mock purchase: ${parsed.data.amount} credits`,
    );

    res.json({ success: true, data: { balance: result.balance } });
  } catch (err) {
    next(err);
  }
});

export const creditsRouter: RouterType = router;
