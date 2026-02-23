import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

vi.mock('../../lib/prisma', () => ({
  prisma: {
    announcement: {
      findMany: vi.fn(),
    },
  },
}));

import { prisma } from '../../lib/prisma';

describe('Announcements routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/announcements/active', () => {
    it('returns currently active announcements', async () => {
      const mockAnnouncements = [
        {
          id: 'a1',
          title: 'Welcome!',
          content: 'Welcome to AIStudio',
          type: 'INFO',
          isActive: true,
          startAt: new Date('2025-01-01'),
          endAt: null,
          createdAt: new Date(),
        },
      ];

      vi.mocked(prisma.announcement.findMany).mockResolvedValue(mockAnnouncements as any);

      const res = await request(app).get('/api/announcements/active');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Welcome!');
    });

    it('returns empty array when no active announcements', async () => {
      vi.mocked(prisma.announcement.findMany).mockResolvedValue([]);

      const res = await request(app).get('/api/announcements/active');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });

    it('does not require authentication', async () => {
      vi.mocked(prisma.announcement.findMany).mockResolvedValue([]);

      const res = await request(app).get('/api/announcements/active');

      expect(res.status).toBe(200);
    });

    it('passes errors to error handler', async () => {
      vi.mocked(prisma.announcement.findMany).mockRejectedValue(
        new Error('Database error'),
      );

      const res = await request(app).get('/api/announcements/active');

      expect(res.status).toBe(500);
    });
  });
});
