import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: { count: vi.fn() },
    task: { count: vi.fn() },
    share: { count: vi.fn() },
  },
}));

import { prisma } from '../../lib/prisma';

describe('Stats routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/stats', () => {
    it('returns platform statistics', async () => {
      vi.mocked(prisma.user.count).mockResolvedValue(1500);
      vi.mocked(prisma.task.count).mockResolvedValue(25000);
      vi.mocked(prisma.share.count).mockResolvedValue(3000);

      const res = await request(app).get('/api/stats');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        totalUsers: 1500,
        totalTasks: 25000,
        totalShares: 3000,
      });
    });

    it('does not require authentication', async () => {
      vi.mocked(prisma.user.count).mockResolvedValue(0);
      vi.mocked(prisma.task.count).mockResolvedValue(0);
      vi.mocked(prisma.share.count).mockResolvedValue(0);

      const res = await request(app).get('/api/stats');

      expect(res.status).toBe(200);
    });

    it('passes errors to error handler', async () => {
      vi.mocked(prisma.user.count).mockRejectedValue(new Error('DB error'));

      const res = await request(app).get('/api/stats');

      expect(res.status).toBe(500);
    });
  });
});
