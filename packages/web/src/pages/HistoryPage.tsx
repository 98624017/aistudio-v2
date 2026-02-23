import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';

type TaskStatus = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';

interface Task {
  id: string;
  toolType: string;
  status: TaskStatus;
  creditsCost: number;
  result?: unknown;
  error?: string;
  createdAt: string;
}

const STATUS_BADGE: Record<TaskStatus, string> = {
  PENDING: 'bg-yellow-500/20 text-yellow-300',
  PROCESSING: 'bg-blue-500/20 text-blue-300',
  SUCCESS: 'bg-green-500/20 text-green-300',
  FAILED: 'bg-red-500/20 text-red-300',
};

export function HistoryPage() {
  const { getAccessToken } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const token = await getAccessToken();
        const res = await api.tasks.history({ page, limit: 20 }, token);
        if (!cancelled) {
          setTasks(res.data as Task[]);
          setTotal((res.meta as { total: number }).total);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [page, getAccessToken]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-white">Generation History</h1>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="py-20 text-center text-gray-500">
          <p className="text-4xl mb-3">📭</p>
          <p>No generations yet. Start creating!</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-surface-2)]">
              <tr className="text-left text-gray-400">
                <th className="px-4 py-3">Tool</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {tasks.map((task) => (
                <tr key={task.id} className="bg-[var(--color-surface-2)]/50">
                  <td className="px-4 py-3 text-white">{task.toolType}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[task.status]}`}>
                      {task.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{task.creditsCost}</td>
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(task.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 20 && (
        <div className="mt-4 flex justify-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm text-gray-400 disabled:opacity-40 hover:text-white"
          >
            Previous
          </button>
          <button
            disabled={page * 20 >= total}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm text-gray-400 disabled:opacity-40 hover:text-white"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
