import { Router, type Router as RouterType } from "express";
import { prisma } from "../lib/prisma";
import { getAuthMiddleware } from "../middleware";

const router = Router();
const requireAuth = getAuthMiddleware();

/** POST /api/auth/ensure-user — Create or return existing user */
router.post("/ensure-user", requireAuth, async (req, res, next) => {
  try {
    const { sub: auth0Id, email, name, picture } = req.auth!;

    if (!auth0Id || !email) {
      res
        .status(400)
        .json({ success: false, error: "Missing auth0Id or email" });
      return;
    }

    const user = await prisma.user.upsert({
      where: { auth0Id: auth0Id as string },
      update: {
        email: email as string,
        name: (name as string) ?? undefined,
        avatarUrl: (picture as string) ?? undefined,
      },
      create: {
        auth0Id: auth0Id as string,
        email: email as string,
        name: (name as string) ?? undefined,
        avatarUrl: (picture as string) ?? undefined,
        credits: 0,
      },
    });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

/** GET /api/auth/me — Get current user info */
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const auth0Id = req.auth!.sub;

    const user = await prisma.user.findUnique({
      where: { auth0Id: auth0Id as string },
    });

    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

export const authRouter: RouterType = router;
