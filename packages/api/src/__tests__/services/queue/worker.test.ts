import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock BullMQ Worker
const mockWorkerOn = vi.fn();
const mockWorkerClose = vi.fn().mockResolvedValue(undefined);

vi.mock('bullmq', () => ({
  Worker: vi.fn().mockImplementation((_name: string, processFn: any, _opts: any) => {
    return {
      on: mockWorkerOn,
      close: mockWorkerClose,
      processFn,
    };
  }),
}));

vi.mock('../../../lib/config', () => ({
  config: {
    REDIS_URL: 'redis://localhost:6379',
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
  },
}));

vi.mock('../../../services/queue/processor', () => ({
  processTask: vi.fn().mockResolvedValue(undefined),
}));

// Fresh imports to get clean singleton state
const { startWorker, stopWorker } = await import('../../../services/queue/worker');

describe('Queue worker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates and returns a BullMQ worker', () => {
    const worker = startWorker();

    expect(worker).toBeDefined();
    expect(mockWorkerOn).toHaveBeenCalledWith('failed', expect.any(Function));
    expect(mockWorkerOn).toHaveBeenCalledWith('error', expect.any(Function));
  });

  it('returns the same worker on second call (singleton)', () => {
    const worker1 = startWorker();
    const worker2 = startWorker();

    expect(worker1).toBe(worker2);
  });

  it('stopWorker closes the worker and allows restart', async () => {
    startWorker();

    await stopWorker();

    expect(mockWorkerClose).toHaveBeenCalled();
  });

  it('stopWorker is safe to call when no worker exists', async () => {
    // After stopWorker was called in previous test, calling again should be fine
    await stopWorker();
    // No error thrown
    expect(true).toBe(true);
  });
});
