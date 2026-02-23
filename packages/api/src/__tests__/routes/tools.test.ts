import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

describe('Tools routes', () => {
  describe('GET /api/tools/status', () => {
    it('returns all 15 tools with status', async () => {
      const res = await request(app).get('/api/tools/status');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(15);

      const first = res.body.data[0];
      expect(first).toHaveProperty('id');
      expect(first).toHaveProperty('name');
      expect(first).toHaveProperty('nameZh');
      expect(first).toHaveProperty('credits');
      expect(first).toHaveProperty('enabled', true);
    });

    it('does not require authentication', async () => {
      const res = await request(app).get('/api/tools/status');
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/tools/:toolId', () => {
    it('returns a single tool config', async () => {
      const res = await request(app).get('/api/tools/gif');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('gif');
    });

    it('returns 404 for unknown tool', async () => {
      const res = await request(app).get('/api/tools/nonexistent');

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
