import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './useAuth';

type TaskStatus = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';

interface TaskPollResult {
  readonly id: string;
  readonly status: TaskStatus;
  readonly progress: number;
  readonly result?: { url?: string; text?: string };
  readonly error?: string;
}

interface UseTaskPollerOptions {
  readonly taskId: string | null;
  readonly maxWaitMs?: number;
  readonly onSuccess?: (result: TaskPollResult) => void;
  readonly onError?: (error: string) => void;
}

/** Progressive polling delays: 2s → 3s → 4s → 5s (then stays at 5s) */
const DELAYS = [2000, 3000, 4000, 5000];

export function useTaskPoller({ taskId, maxWaitMs = 120_000, onSuccess, onError }: UseTaskPollerOptions) {
  const { getAccessToken } = useAuth();
  const [status, setStatus] = useState<TaskStatus | null>(null);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<TaskPollResult | null>(null);
  const pollCount = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTime = useRef(0);

  const poll = useCallback(async () => {
    if (!taskId) return;

    try {
      const token = await getAccessToken();
      const res = await api.tasks.poll(taskId, token);
      const data = res.data as TaskPollResult;

      setStatus(data.status);
      setProgress(data.progress);

      if (data.status === 'SUCCESS') {
        setResult(data);
        onSuccess?.(data);
        return; // Stop polling
      }

      if (data.status === 'FAILED') {
        setResult(data);
        onError?.(data.error ?? 'Task failed');
        return; // Stop polling
      }

      // Check timeout
      if (Date.now() - startTime.current > maxWaitMs) {
        onError?.('Task timed out');
        return;
      }

      // Schedule next poll with progressive delay
      const delay = DELAYS[Math.min(pollCount.current, DELAYS.length - 1)];
      pollCount.current += 1;
      timerRef.current = setTimeout(() => void poll(), delay);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Polling error');
    }
  }, [taskId, getAccessToken, maxWaitMs, onSuccess, onError]);

  useEffect(() => {
    if (!taskId) return;

    pollCount.current = 0;
    startTime.current = Date.now();
    setStatus('PENDING');
    setProgress(0);
    setResult(null);

    // Initial poll after 1s
    timerRef.current = setTimeout(() => void poll(), 1000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [taskId, poll]);

  return { status, progress, result };
}
