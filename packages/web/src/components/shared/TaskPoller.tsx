import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../lib/api';

interface TaskResult {
  readonly url?: string;
  readonly text?: string;
  readonly mimeType?: string;
}

interface TaskPollerProps {
  readonly taskId: string;
  readonly onSuccess: (result: TaskResult) => void;
  readonly onError: (error: string) => void;
  readonly children?: ReactNode;
}

const POLL_INTERVALS = [2000, 3000, 4000, 5000];
const MAX_WAIT_MS = 120_000;

export function TaskPoller({ taskId, onSuccess, onError, children }: TaskPollerProps) {
  const { getAccessToken } = useAuth();
  const [status, setStatus] = useState<string>('PENDING');
  const stopRef = useRef(false);

  useEffect(() => {
    stopRef.current = false;
    let elapsed = 0;
    let attemptIndex = 0;

    const poll = async () => {
      if (stopRef.current) return;
      if (elapsed >= MAX_WAIT_MS) {
        onError('Generation timed out. Please try again.');
        return;
      }

      try {
        const token = await getAccessToken();
        const res = await api.tasks.poll(taskId, token);
        const task = res.data as { status: string; result?: TaskResult; error?: string };
        setStatus(task.status);

        if (task.status === 'SUCCESS') {
          onSuccess(task.result ?? {});
          return;
        }
        if (task.status === 'FAILED') {
          onError(task.error ?? 'Generation failed');
          return;
        }
      } catch (err) {
        // Network error — keep polling
      }

      const delay = POLL_INTERVALS[Math.min(attemptIndex, POLL_INTERVALS.length - 1)];
      elapsed += delay;
      attemptIndex++;
      setTimeout(poll, delay);
    };

    setTimeout(poll, POLL_INTERVALS[0]);
    return () => { stopRef.current = true; };
  }, [taskId, getAccessToken, onSuccess, onError]);

  return (
    <div className="flex flex-col items-center gap-3 py-8">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      <p className="text-sm text-gray-400 capitalize">{status.toLowerCase()}...</p>
      {children}
    </div>
  );
}
