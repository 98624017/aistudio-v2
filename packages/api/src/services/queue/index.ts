import { Queue } from "bullmq";
import { prisma } from "../../lib/prisma";
import { config } from "../../lib/config";
import { deductCredits } from "../credits";

/** Default credits cost per generation */
const DEFAULT_CREDIT_COST = 10;

/** Lazy-initialized BullMQ queue */
let queue: Queue | null = null;

function getQueue(): Queue {
  if (!queue) {
    queue = new Queue("ai-tasks", {
      connection: { url: config.REDIS_URL },
    });
  }
  return queue;
}

/** Input for enqueue — matches the shared GenerateRequest */
export interface EnqueueInput {
  readonly toolType: string;
  readonly prompt: string;
  readonly settings?: Record<string, unknown>;
  readonly feature?: string;
  readonly creditsCost?: number;
}

/** Result of enqueueTask */
export interface EnqueueResult {
  readonly taskId: string;
  readonly jobId: string;
}

/**
 * Create a Task record, deduct credits, and enqueue a BullMQ job.
 */
export async function enqueueTask(
  userId: string,
  input: EnqueueInput,
): Promise<EnqueueResult> {
  const creditsCost = input.creditsCost ?? DEFAULT_CREDIT_COST;

  // Deduct credits first (throws InsufficientCreditsError if balance too low)
  await deductCredits(userId, creditsCost, input.toolType);

  // Create Prisma Task record
  const task = await prisma.task.create({
    data: {
      userId,
      toolType: input.toolType,
      feature: input.feature ?? null,
      status: "PENDING",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      input: input as any,
      creditsCost,
    },
  });

  // Enqueue BullMQ job
  const q = getQueue();
  const job = await q.add("generate", {
    taskId: task.id,
    userId,
    toolType: input.toolType,
    prompt: input.prompt,
    settings: input.settings ?? {},
  });

  return { taskId: task.id, jobId: job.id! };
}

/**
 * Close the queue connection gracefully.
 */
export async function closeQueue(): Promise<void> {
  if (queue) {
    await queue.close();
    queue = null;
  }
}
