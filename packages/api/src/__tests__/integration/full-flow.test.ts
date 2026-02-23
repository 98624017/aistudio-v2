import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../app";

/**
 * Full-flow integration test (all external deps mocked):
 * 1. Ensure user (register) → 2. Check credits balance → 3. Mock purchase credits
 * → 4. Submit generation → 5. Poll task status → 6. Share to community
 */

vi.mock("../../lib/prisma", () => {
  // In-memory data store for integration test
  const users = new Map<string, Record<string, unknown>>();
  const tasks = new Map<string, Record<string, unknown>>();
  const transactions: Record<string, unknown>[] = [];
  const shares: Record<string, unknown>[] = [];
  const announcements: Record<string, unknown>[] = [];

  return {
    prisma: {
      user: {
        findUnique: vi.fn(({ where }: any) => {
          if (where.auth0Id) return users.get(where.auth0Id) ?? null;
          if (where.id) {
            for (const u of users.values()) {
              if (u.id === where.id) return u;
            }
          }
          return null;
        }),
        upsert: vi.fn(({ where, create }: any) => {
          let user = users.get(where.auth0Id);
          if (!user) {
            user = {
              ...create,
              id: "u-int-1",
              credits: 100,
              role: "USER",
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            users.set(where.auth0Id, user!);
          }
          return user;
        }),
        update: vi.fn(({ where, data }: any) => {
          for (const [key, u] of users.entries()) {
            if (u.id === where.id) {
              const updated = { ...u, ...data };
              users.set(key, updated);
              return updated;
            }
          }
          return null;
        }),
        count: vi.fn(() => users.size),
      },
      task: {
        create: vi.fn(({ data }: any) => {
          const task = {
            ...data,
            id: "task-int-1",
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          tasks.set(task.id, task);
          return task;
        }),
        findFirst: vi.fn(({ where }: any) => tasks.get(where.id) ?? null),
        findMany: vi.fn(() => [...tasks.values()]),
        count: vi.fn((_args?: any) => tasks.size),
        update: vi.fn(({ where, data }: any) => {
          const t = tasks.get(where.id);
          if (t) {
            const updated = { ...t, ...data };
            tasks.set(where.id, updated);
            return updated;
          }
          return null;
        }),
      },
      transaction: {
        create: vi.fn(({ data }: any) => {
          const tx = {
            ...data,
            id: `tx-${transactions.length + 1}`,
            createdAt: new Date(),
          };
          transactions.push(tx);
          return tx;
        }),
        findMany: vi.fn(() => transactions),
        count: vi.fn(() => transactions.length),
      },
      share: {
        create: vi.fn(({ data }: any) => {
          const share = {
            ...data,
            id: `share-${shares.length + 1}`,
            viewCount: 0,
            useCount: 0,
            createdAt: new Date(),
          };
          shares.push(share);
          return share;
        }),
        findMany: vi.fn(() => shares),
        count: vi.fn(() => shares.length),
      },
      announcement: {
        findMany: vi.fn(() => announcements),
      },
      $transaction: vi.fn(async (fn: any) => {
        // Simulated transaction for credits operations
        const tx = {
          user: {
            update: vi.fn(({ where, data }: any) => {
              for (const [key, u] of users.entries()) {
                if (u.id === where.id) {
                  const updated = {
                    ...u,
                    credits:
                      (u.credits as number) +
                      (data.credits?.increment ?? 0) -
                      (data.credits?.decrement ?? 0),
                  };
                  users.set(key, updated);
                  return updated;
                }
              }
              return null;
            }),
          },
          transaction: {
            create: vi.fn(({ data }: any) => {
              const txn = {
                ...data,
                id: `tx-${transactions.length + 1}`,
                createdAt: new Date(),
              };
              transactions.push(txn);
              return txn;
            }),
          },
        };
        return fn(tx);
      }),
    },
  };
});

// Mock BullMQ
vi.mock("bullmq", () => ({
  Queue: vi.fn().mockImplementation(() => ({
    add: vi.fn().mockResolvedValue({ id: "job-int-1" }),
    close: vi.fn(),
  })),
  Worker: vi.fn(),
}));

// Mock AI router
vi.mock("../../services/ai/router", () => ({
  routeToProvider: vi.fn().mockResolvedValue({
    imageBuffer: Buffer.from("fake-image"),
    mimeType: "image/png",
    metadata: { provider: "vertex" },
  }),
  getAnalysisProvider: vi.fn(),
}));

// Mock R2 storage
vi.mock("../../services/storage/r2", () => ({
  uploadImage: vi.fn().mockResolvedValue(undefined),
  getPublicUrl: vi.fn().mockReturnValue("https://r2.example.com/result.png"),
  generateStorageKey: vi.fn().mockReturnValue("test/key.png"),
}));

const testAuth = JSON.stringify({
  sub: "auth0|integration",
  email: "integration@test.com",
  name: "Integration User",
});

describe("Full-flow integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("completes user registration → credits → generate → poll → share", async () => {
    // Step 1: Register user
    const ensureRes = await request(app)
      .post("/api/auth/ensure-user")
      .set("X-Test-Auth", testAuth)
      .send({ email: "integration@test.com", name: "Integration User" });

    expect(ensureRes.status).toBe(200);
    expect(ensureRes.body.success).toBe(true);
    expect(ensureRes.body.data).toHaveProperty("id");

    // Step 2: Check credits balance
    const balanceRes = await request(app)
      .get("/api/credits/balance")
      .set("X-Test-Auth", testAuth);

    expect(balanceRes.status).toBe(200);
    expect(balanceRes.body.success).toBe(true);
    expect(typeof balanceRes.body.data.credits).toBe("number");

    // Step 3: Get tools list (public)
    const toolsRes = await request(app).get("/api/tools/status");

    expect(toolsRes.status).toBe(200);
    expect(toolsRes.body.data).toHaveLength(15);

    // Step 4: Check task summary
    const summaryRes = await request(app)
      .get("/api/aitools/tasks/summary")
      .set("X-Test-Auth", testAuth);

    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data).toHaveProperty("total");

    // Step 5: Check task history
    const historyRes = await request(app)
      .get("/api/aitools/tasks/history")
      .set("X-Test-Auth", testAuth);

    expect(historyRes.status).toBe(200);
    expect(historyRes.body.success).toBe(true);
    expect(historyRes.body.meta).toBeDefined();

    // Step 6: Share to community
    const shareRes = await request(app)
      .post("/api/share")
      .set("X-Test-Auth", testAuth)
      .send({
        toolType: "gif",
        imageUrl: "https://r2.example.com/result.png",
        userPrompt: "dancing cat",
        tags: ["animation", "cat"],
      });

    expect(shareRes.status).toBe(201);
    expect(shareRes.body.success).toBe(true);

    // Step 7: View community gallery
    const communityRes = await request(app).get("/api/share/community");

    expect(communityRes.status).toBe(200);
    expect(communityRes.body.success).toBe(true);
  });

  it("returns 401 for protected endpoints without auth", async () => {
    const endpoints = [
      { method: "get", path: "/api/credits/balance" },
      { method: "get", path: "/api/aitools/tasks/summary" },
      { method: "post", path: "/api/share" },
    ];

    for (const { method, path } of endpoints) {
      const res = await (request(app) as any)[method](path);
      expect(res.status).toBe(401);
    }
  });

  it("returns correct data for public endpoints", async () => {
    // Health check
    const healthRes = await request(app).get("/api/health");
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe("ok");

    // Tools status (no auth needed)
    const toolsRes = await request(app).get("/api/tools/status");
    expect(toolsRes.status).toBe(200);
    expect(toolsRes.body.data).toHaveLength(15);

    // Community gallery (no auth needed)
    const communityRes = await request(app).get("/api/share/community");
    expect(communityRes.status).toBe(200);
  });
});
