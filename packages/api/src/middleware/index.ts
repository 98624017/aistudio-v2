import type { RequestHandler } from 'express';
import { authMiddleware } from './auth';
import { testAuthMiddleware } from './test-auth';

/** Returns the appropriate auth middleware based on environment */
export function getAuthMiddleware(): RequestHandler {
  if (process.env.NODE_ENV === 'test') {
    return testAuthMiddleware;
  }
  return authMiddleware as unknown as RequestHandler;
}
