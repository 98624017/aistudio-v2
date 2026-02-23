import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

// Mock prisma
vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: {
      upsert: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}));

// Import after mock
import { prisma } from '../../lib/prisma';

const mockUser = {
  id: 'test-user-id',
  auth0Id: 'auth0|123',
  email: 'test@example.com',
  name: 'Test User',
  avatarUrl: null,
  credits: 100,
  role: 'USER' as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Auth routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/auth/ensure-user', () => {
    it('creates or returns existing user', async () => {
      vi.mocked(prisma.user.upsert).mockResolvedValue(mockUser);

      const res = await request(app)
        .post('/api/auth/ensure-user')
        .set('X-Test-Auth', JSON.stringify({ sub: 'auth0|123', email: 'test@example.com', name: 'Test User' }))
        .send();

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('test@example.com');
      expect(prisma.user.upsert).toHaveBeenCalledOnce();
    });

    it('returns 401 without auth', async () => {
      const res = await request(app)
        .post('/api/auth/ensure-user')
        .send();

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns current user info', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);

      const res = await request(app)
        .get('/api/auth/me')
        .set('X-Test-Auth', JSON.stringify({ sub: 'auth0|123' }));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.credits).toBe(100);
    });

    it('returns 401 without auth', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 404 if user not found', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

      const res = await request(app)
        .get('/api/auth/me')
        .set('X-Test-Auth', JSON.stringify({ sub: 'auth0|unknown' }));

      expect(res.status).toBe(404);
    });
  });
});
