import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    share: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
  },
}));

import { prisma } from '../../lib/prisma';

const testAuth = JSON.stringify({ sub: 'auth0|123' });

describe('Share routes', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('GET /api/share/community', () => {
    it('returns paginated community shares', async () => {
      const mockShare = {
        id: 's1',
        toolType: 'gif',
        imageUrl: 'https://r2.example.com/img.png',
        thumbnailUrl: null,
        userPrompt: 'a dancing cat',
        viewCount: 5,
        useCount: 0,
        createdAt: new Date(),
        user: { name: 'Test', avatarUrl: null },
      };

      vi.mocked(prisma.share.findMany).mockResolvedValue([mockShare as never]);
      vi.mocked(prisma.share.count).mockResolvedValue(1);

      const res = await request(app).get('/api/share/community?page=1&limit=10');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.meta.total).toBe(1);
    });

    it('does not require authentication', async () => {
      vi.mocked(prisma.share.findMany).mockResolvedValue([]);
      vi.mocked(prisma.share.count).mockResolvedValue(0);

      const res = await request(app).get('/api/share/community');
      expect(res.status).toBe(200);
    });
  });

  describe('POST /api/share', () => {
    it('creates a share for authenticated user', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'u1', auth0Id: 'auth0|123', email: 'test@test.com',
        name: null, avatarUrl: null, credits: 100, role: 'USER',
        createdAt: new Date(), updatedAt: new Date(),
      } as never);

      vi.mocked(prisma.share.create).mockResolvedValue({
        id: 's2', userId: 'u1', toolType: 'gif',
        imageUrl: 'https://r2.example.com/img.png',
        thumbnailUrl: null, gifUrl: null,
        userPrompt: null, tags: [], viewCount: 0, useCount: 0,
        isPublic: true, createdAt: new Date(),
      } as never);

      const res = await request(app)
        .post('/api/share')
        .set('X-Test-Auth', testAuth)
        .send({ toolType: 'gif', imageUrl: 'https://r2.example.com/img.png' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('returns 401 without auth', async () => {
      const res = await request(app)
        .post('/api/share')
        .send({ toolType: 'gif', imageUrl: 'x' });
      expect(res.status).toBe(401);
    });
  });
});
