import { Worker } from 'bullmq';
import { config } from '../../lib/config';
import { processTask, type TaskJobData } from './processor';

/** Lazy-initialized BullMQ worker */
let worker: Worker | null = null;

/**
 * Start the BullMQ worker that processes AI generation jobs.
 */
export function startWorker(): Worker {
  if (worker) return worker;

  worker = new Worker<TaskJobData>(
    'ai-tasks',
    async (job) => {
      console.log(`[Worker] Processing job ${job.id} for task ${job.data.taskId}`);
      await processTask(job.data);
      console.log(`[Worker] Completed job ${job.id}`);
    },
    {
      connection: { url: config.REDIS_URL },
      concurrency: 3,
    },
  );

  worker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed:`, err.message);
  });

  worker.on('error', (err) => {
    console.error('[Worker] Worker error:', err.message);
  });

  return worker;
}

/**
 * Stop the worker gracefully.
 */
export async function stopWorker(): Promise<void> {
  if (worker) {
    await worker.close();
    worker = null;
  }
}
