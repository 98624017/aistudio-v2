import { Router, type Router as RouterType } from 'express';
import { TOOLS } from '@aistudio/shared';
import { createToolRouter } from './factory';

const router = Router();

// Register all 15 tool routes using the factory pattern
// Each tool gets: POST /api/aitools/:toolId/generate
for (const tool of TOOLS) {
  router.use(`/${tool.id}`, createToolRouter(tool.id, tool.defaultCredits));
}

export const aitoolsRouter: RouterType = router;
