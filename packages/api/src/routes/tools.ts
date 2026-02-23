import { Router, type Router as RouterType } from "express";
import { TOOLS } from "@aistudio/shared";

const router = Router();

/** GET /api/tools/status — returns all 15 tools with availability status */
router.get("/status", (_req, res) => {
  const tools = TOOLS.map((t) => ({
    id: t.id,
    name: t.name,
    nameZh: t.nameZh,
    description: t.description,
    credits: t.defaultCredits,
    enabled: true, // All tools enabled by default
  }));

  res.json({ success: true, data: tools });
});

/** GET /api/tools/:toolId — returns a single tool config */
router.get("/:toolId", (req, res) => {
  const tool = TOOLS.find((t) => t.id === req.params.toolId);
  if (!tool) {
    res.status(404).json({ success: false, error: "Tool not found" });
    return;
  }
  res.json({ success: true, data: { ...tool, enabled: true } });
});

export const toolsRouter: RouterType = router;
