import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

vi.mock('../../lib/prisma', () => ({
  prisma: {
    $transaction: vi.fn(),
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
      upsert: vi.fn(),
    },
    transaction: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
  },
}));

import { prisma } from '../../lib/prisma';

const testAuth = JSON.stringify({ sub: 'auth0|123' });

describe('Credits routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/credits/balance', () => {
    it('returns user credits balance', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'u1',
        auth0Id: 'auth0|123',
        email: 'test@test.com',
        name: null,
        avatarUrl: null,
        credits: 500,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .get('/api/credits/balance')
        .set('X-Test-Auth', testAuth);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.credits).toBe(500);
    });

    it('returns 401 without auth', async () => {
      const res = await request(app).get('/api/credits/balance');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/credits/transactions', () => {
    it('returns paginated transactions', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'u1',
        auth0Id: 'auth0|123',
        email: 'test@test.com',
        name: null,
        avatarUrl: null,
        credits: 500,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      vi.mocked(prisma.transaction.findMany).mockResolvedValue([]);
      vi.mocked(prisma.transaction.count).mockResolvedValue(0);

      const res = await request(app)
        .get('/api/credits/transactions?page=1&limit=10')
        .set('X-Test-Auth', testAuth);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
      expect(res.body.meta).toBeDefined();
    });
  });

  describe('POST /api/credits/mock-purchase', () => {
    it('adds credits to user', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'u1',
        auth0Id: 'auth0|123',
        email: 'test@test.com',
        name: null,
        avatarUrl: null,
        credits: 500,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
        const tx = {
          user: {
            update: vi.fn().mockResolvedValue({ id: 'u1', credits: 600 }),
          },
          transaction: {
            create: vi.fn().mockResolvedValue({ id: 't1' }),
          },
        };
        return fn(tx);
      });

      const res = await request(app)
        .post('/api/credits/mock-purchase')
        .set('X-Test-Auth', testAuth)
        .send({ amount: 100 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('rejects invalid amount', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'u1',
        auth0Id: 'auth0|123',
        email: 'test@test.com',
        name: null,
        avatarUrl: null,
        credits: 500,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/credits/mock-purchase')
        .set('X-Test-Auth', testAuth)
        .send({ amount: -50 });

      expect(res.status).toBe(400);
    });
  });
});
