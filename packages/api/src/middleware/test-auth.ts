import type { Request, Response, NextFunction } from 'express';

/**
 * Test auth middleware — reads auth from X-Test-Auth header.
 * Only used when NODE_ENV === 'test'.
 */
export function testAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const testAuth = req.headers['x-test-auth'];
  if (!testAuth || typeof testAuth !== 'string') {
    res.status(401).json({ success: false, error: 'No authorization token provided' });
    return;
  }

  try {
    req.auth = JSON.parse(testAuth);
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid test auth header' });
  }
}
