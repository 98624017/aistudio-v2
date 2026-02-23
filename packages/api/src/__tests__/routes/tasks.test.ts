import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../app";

vi.mock("../../lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    task: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
  },
}));

import { prisma } from "../../lib/prisma";

const testAuth = JSON.stringify({ sub: "auth0|123" });

const mockUser = {
  id: "u1",
  auth0Id: "auth0|123",
  email: "test@test.com",
  name: null,
  avatarUrl: null,
  credits: 500,
  role: "USER" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockTask = {
  id: "task-abc",
  userId: "u1",
  toolType: "gif",
  feature: null,
  status: "SUCCESS",
  progress: 100,
  message: null,
  input: { prompt: "test" },
  result: { url: "https://r2.example.com/result.gif" },
  error: null,
  creditsCost: 10,
  aiProvider: "gemini",
  startedAt: new Date(),
  completedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
} as any;

describe("Task routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/aitools/tasks/summary", () => {
    it("returns task counts by status", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);
      vi.mocked(prisma.task.count)
        .mockResolvedValueOnce(2) // PENDING
        .mockResolvedValueOnce(1) // PROCESSING
        .mockResolvedValueOnce(10) // SUCCESS
        .mockResolvedValueOnce(3); // FAILED

      const res = await request(app)
        .get("/api/aitools/tasks/summary")
        .set("X-Test-Auth", testAuth);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        pending: 2,
        processing: 1,
        success: 10,
        failed: 3,
        total: 16,
      });
    });

    it("returns 401 without auth", async () => {
      const res = await request(app).get("/api/aitools/tasks/summary");
      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/aitools/tasks/history", () => {
    it("returns paginated task history", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);
      vi.mocked(prisma.task.findMany).mockResolvedValue([mockTask]);
      vi.mocked(prisma.task.count).mockResolvedValue(1);

      const res = await request(app)
        .get("/api/aitools/tasks/history?page=1&limit=10")
        .set("X-Test-Auth", testAuth);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.meta).toMatchObject({
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it("filters by status when query param provided", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);
      vi.mocked(prisma.task.findMany).mockResolvedValue([]);
      vi.mocked(prisma.task.count).mockResolvedValue(0);

      const res = await request(app)
        .get("/api/aitools/tasks/history?status=SUCCESS")
        .set("X-Test-Auth", testAuth);

      expect(res.status).toBe(200);
      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: "SUCCESS" }),
        }),
      );
    });
  });

  describe("GET /api/aitools/tasks/:taskId", () => {
    it("returns task data for owner", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(mockTask);

      const res = await request(app)
        .get("/api/aitools/tasks/task-abc")
        .set("X-Test-Auth", testAuth);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe("task-abc");
      expect(res.body.data.status).toBe("SUCCESS");
    });

    it("returns 404 for unknown task", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);
      vi.mocked(prisma.task.findFirst).mockResolvedValue(null);

      const res = await request(app)
        .get("/api/aitools/tasks/no-such-task")
        .set("X-Test-Auth", testAuth);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it("returns 401 without auth", async () => {
      const res = await request(app).get("/api/aitools/tasks/task-abc");
      expect(res.status).toBe(401);
    });
  });
});
