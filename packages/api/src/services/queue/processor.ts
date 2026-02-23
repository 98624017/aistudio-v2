import { prisma } from "../../lib/prisma";
import { routeToProvider } from "../ai/router";
import { uploadImage, getPublicUrl, generateStorageKey } from "../storage/r2";
import { refundCredits } from "../credits";

/** Shape of a BullMQ job data payload */
export interface TaskJobData {
  readonly taskId: string;
  readonly userId: string;
  readonly toolType: string;
  readonly prompt: string;
  readonly settings: Record<string, unknown>;
}

/**
 * Process a single AI generation task.
 * 1. Mark task PROCESSING
 * 2. Call AI provider via router
 * 3. Upload result to R2
 * 4. Mark task SUCCESS with result URL
 * On failure: mark FAILED, refund credits.
 */
export async function processTask(data: TaskJobData): Promise<void> {
  const { taskId, userId, toolType, prompt, settings } = data;

  // Mark as PROCESSING
  await prisma.task.update({
    where: { id: taskId },
    data: { status: "PROCESSING", startedAt: new Date() },
  });

  try {
    // Call AI provider
    const aiResult = await routeToProvider(toolType, prompt, settings);

    // Upload result if we have an image buffer
    let resultUrl: string | undefined;
    if (aiResult.imageBuffer) {
      const key = generateStorageKey(
        toolType,
        taskId,
        aiResult.mimeType === "image/gif" ? "gif" : "png",
      );
      await uploadImage(
        aiResult.imageBuffer,
        key,
        aiResult.mimeType ?? "image/png",
      );
      resultUrl = getPublicUrl(key);
    }

    // Mark SUCCESS
    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: "SUCCESS",
        progress: 100,
        result: {
          url: resultUrl,
          text: aiResult.text,
          mimeType: aiResult.mimeType,
          provider: aiResult.metadata?.provider as string | undefined,
        },
        aiProvider: aiResult.metadata?.provider as string | undefined,
        completedAt: new Date(),
      },
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";

    // Mark FAILED
    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: "FAILED",
        error: errorMessage,
        completedAt: new Date(),
      },
    });

    // Refund credits on failure
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { creditsCost: true },
    });
    if (task && task.creditsCost > 0) {
      await refundCredits(userId, task.creditsCost, taskId);
    }

    throw err; // Re-throw for BullMQ retry logic
  }
}
