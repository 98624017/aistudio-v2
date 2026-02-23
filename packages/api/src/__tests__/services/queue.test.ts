import { describe, it, expect, vi, beforeEach } from "vitest";

/** Mock BullMQ Queue before importing the service */
vi.mock("bullmq", () => ({
  Queue: vi.fn().mockImplementation(() => ({
    add: vi.fn().mockResolvedValue({ id: "job-1" }),
    close: vi.fn().mockResolvedValue(undefined),
  })),
  Worker: vi.fn(),
}));

vi.mock("../../lib/prisma", () => ({
  prisma: {
    task: {
      create: vi.fn(),
      update: vi.fn(),
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    transaction: { create: vi.fn() },
    $transaction: vi.fn(),
  },
}));

vi.mock("../../services/credits", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../services/credits")>();
  return {
    ...actual,
    deductCredits: vi.fn().mockResolvedValue({ balance: 990 }),
    refundCredits: vi.fn().mockResolvedValue({ balance: 1000 }),
  };
});

vi.mock("../../services/ai/router", () => ({
  routeToProvider: vi.fn(),
}));

vi.mock("../../services/storage/r2", () => ({
  uploadImage: vi.fn().mockResolvedValue(undefined),
  getPublicUrl: vi.fn().mockReturnValue("https://r2.example.com/result.png"),
  generateStorageKey: vi.fn().mockReturnValue("gif/task-1/result.png"),
}));

vi.mock("../../lib/config", () => ({
  config: {
    REDIS_URL: "redis://localhost:6379",
    NODE_ENV: "test",
  },
}));

import { prisma } from "../../lib/prisma";
import { deductCredits, refundCredits } from "../../services/credits";
import { routeToProvider } from "../../services/ai/router";

// Lazy import to ensure mocks are in place
const { enqueueTask } = await import("../../services/queue/index");
const { processTask } = await import("../../services/queue/processor");

const mockTask = {
  id: "task-1",
  userId: "u1",
  toolType: "gif",
  feature: null,
  status: "PENDING" as const,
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
};

describe("Queue service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("enqueueTask", () => {
    it("deducts credits and creates task record", async () => {
      vi.mocked(prisma.task.create).mockResolvedValue(mockTask);

      const result = await enqueueTask("u1", {
        toolType: "gif",
        prompt: "A red panda doing backflips",
        settings: { width: 512 },
      });

      expect(deductCredits).toHaveBeenCalledWith("u1", 10, "gif");
      expect(prisma.task.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: "u1",
            toolType: "gif",
            status: "PENDING",
            creditsCost: 10,
          }),
        }),
      );
      expect(result.taskId).toBe("task-1");
      expect(result.jobId).toBe("job-1");
    });

    it("propagates InsufficientCreditsError from deductCredits", async () => {
      const { InsufficientCreditsError } =
        await import("../../services/credits");
      vi.mocked(deductCredits).mockRejectedValueOnce(
        new InsufficientCreditsError(10, 0),
      );

      await expect(
        enqueueTask("u1", { toolType: "gif", prompt: "test" }),
      ).rejects.toThrow("Insufficient credits");

      expect(prisma.task.create).not.toHaveBeenCalled();
    });
  });

  describe("processTask", () => {
    const jobData = {
      taskId: "task-1",
      userId: "u1",
      toolType: "gif",
      prompt: "A cat dancing",
      settings: {},
    };

    it("marks task SUCCESS with result URL on successful generation", async () => {
      vi.mocked(prisma.task.update).mockResolvedValue({
        ...mockTask,
        status: "PROCESSING",
      });
      vi.mocked(routeToProvider).mockResolvedValue({
        imageBuffer: Buffer.from("fake-image-data"),
        mimeType: "image/gif",
        metadata: { provider: "gemini" },
      });

      await processTask(jobData);

      // Should mark PROCESSING first
      expect(prisma.task.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "task-1" },
          data: expect.objectContaining({ status: "PROCESSING" }),
        }),
      );

      // Should mark SUCCESS last
      expect(prisma.task.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "task-1" },
          data: expect.objectContaining({ status: "SUCCESS", progress: 100 }),
        }),
      );

      expect(refundCredits).not.toHaveBeenCalled();
    });

    it("marks task FAILED and refunds credits on AI error", async () => {
      vi.mocked(prisma.task.update).mockResolvedValue({
        ...mockTask,
        status: "PROCESSING",
      });
      vi.mocked(routeToProvider).mockRejectedValueOnce(
        new Error("AI provider unavailable"),
      );
      vi.mocked(prisma.task.findUnique).mockResolvedValue(mockTask);

      await expect(processTask(jobData)).rejects.toThrow(
        "AI provider unavailable",
      );

      // Should mark FAILED
      expect(prisma.task.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "task-1" },
          data: expect.objectContaining({
            status: "FAILED",
            error: "AI provider unavailable",
          }),
        }),
      );

      // Should refund credits
      expect(refundCredits).toHaveBeenCalledWith("u1", 10, "task-1");
    });
  });
});
