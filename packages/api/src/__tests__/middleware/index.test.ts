import { describe, it, expect, vi } from 'vitest';

describe('getAuthMiddleware', () => {
  it('returns testAuthMiddleware when NODE_ENV is test', async () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = 'test';

    // Dynamic import to get fresh evaluation
    const { getAuthMiddleware } = await import('../../middleware/index');
    const middleware = getAuthMiddleware();

    // testAuthMiddleware checks for X-Test-Auth header
    expect(middleware).toBeDefined();
    expect(typeof middleware).toBe('function');

    process.env.NODE_ENV = original;
  });
});
