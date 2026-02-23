import { Router, type Router as RouterType } from "express";
import type { ToolId } from "@aistudio/shared";
import { getAuthMiddleware } from "../../middleware";
import { prisma } from "../../lib/prisma";
import { enqueueTask } from "../../services/queue";
import { getBuilder } from "../../services/prompt/builders";

/**
 * Factory that creates a standard tool router with POST /generate endpoint.
 * Every AI tool shares this same pattern: validate → deduct → enqueue → respond.
 */
export function createToolRouter(
  toolId: ToolId,
  creditsCost: number,
): RouterType {
  const router = Router();
  const requireAuth = getAuthMiddleware();

  /** POST /api/aitools/:tool/generate */
  router.post("/generate", requireAuth, async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { auth0Id: req.auth!.sub },
      });
      if (!user) {
        res.status(404).json({ success: false, error: "User not found" });
        return;
      }

      const { userInput, settings = {} } = req.body as {
        userInput?: string;
        settings?: Record<string, unknown>;
      };

      // Build prompts using the tool-specific builder
      const builder = getBuilder(toolId);
      const prompt = builder.buildUserPrompt(settings, userInput);

      // Enqueue: deducts credits + creates task + adds BullMQ job
      const { taskId } = await enqueueTask(user.id, {
        toolType: toolId,
        prompt,
        settings: {
          ...settings,
          systemPrompt: builder.buildSystemPrompt(settings),
        },
        creditsCost,
      });

      res.status(202).json({ success: true, data: { taskId } });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
