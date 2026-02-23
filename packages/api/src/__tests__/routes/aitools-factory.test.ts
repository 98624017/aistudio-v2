import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    task: { create: vi.fn() },
    $transaction: vi.fn(),
    transaction: { create: vi.fn() },
  },
}));

vi.mock('bullmq', () => ({
  Queue: vi.fn().mockImplementation(() => ({
    add: vi.fn().mockResolvedValue({ id: 'job-1' }),
    close: vi.fn(),
  })),
  Worker: vi.fn(),
}));

vi.mock('../../services/credits', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/credits')>();
  return {
    ...actual,
    deductCredits: vi.fn().mockResolvedValue({ balance: 90, transactionId: 't1' }),
  };
});

vi.mock('../../lib/config', () => ({
  config: {
    REDIS_URL: 'redis://localhost:6379',
    NODE_ENV: 'test',
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
  },
}));

import { prisma } from '../../lib/prisma';

const testAuth = JSON.stringify({ sub: 'auth0|123' });

const mockUser = {
  id: 'u1',
  auth0Id: 'auth0|123',
  email: 'test@test.com',
  name: null,
  avatarUrl: null,
  credits: 100,
  role: 'USER',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('AI Tools factory routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/aitools/gif/generate', () => {
    it('accepts a valid generation request', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(prisma.task.create).mockResolvedValue({
        id: 'task-1',
        userId: 'u1',
        toolType: 'gif',
        feature: null,
        status: 'PENDING',
        progress: 0,
        message: null,
        input: {},
        result: null,
        error: null,
        creditsCost: 10,
        aiProvider: null,
        startedAt: null,
        completedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .post('/api/aitools/gif/generate')
        .set('X-Test-Auth', testAuth)
        .send({
          userInput: 'A dancing cat',
          settings: { preset: 'bounce' },
        });

      expect(res.status).toBe(202);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('taskId');
    });

    it('returns 401 without auth', async () => {
      const res = await request(app)
        .post('/api/aitools/gif/generate')
        .send({ userInput: 'test' });

      expect(res.status).toBe(401);
    });

    it('returns 404 for unknown user', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/aitools/gif/generate')
        .set('X-Test-Auth', testAuth)
        .send({ userInput: 'test' });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('User not found');
    });

    it('validates request body', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser as any);

      // userInput is allowed to be a string of max 10000 chars
      const longInput = 'x'.repeat(10001);
      const res = await request(app)
        .post('/api/aitools/gif/generate')
        .set('X-Test-Auth', testAuth)
        .send({ userInput: longInput });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/aitools/studio/generate', () => {
    it('works for a different tool', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser as any);
      vi.mocked(prisma.task.create).mockResolvedValue({
        id: 'task-2',
        userId: 'u1',
        toolType: 'studio',
        feature: null,
        status: 'PENDING',
        progress: 0,
        message: null,
        input: {},
        result: null,
        error: null,
        creditsCost: 10,
        aiProvider: null,
        startedAt: null,
        completedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .post('/api/aitools/studio/generate')
        .set('X-Test-Auth', testAuth)
        .send({
          userInput: 'Product photo',
          settings: { lens: '50mm' },
        });

      expect(res.status).toBe(202);
      expect(res.body.success).toBe(true);
    });
  });
});
