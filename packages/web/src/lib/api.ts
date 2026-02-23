/** Base URL for all API calls (proxied in dev, direct in prod) */
const API_BASE = '/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Unified authenticated fetch wrapper */
export async function fetchWithAuth<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = undefined;
    }
    const message = (body as { error?: string })?.error ?? res.statusText;
    throw new ApiError(res.status, message, body);
  }

  return res.json() as Promise<T>;
}

/** API helper functions */
export const api = {
  tasks: {
    poll: (taskId: string, token: string) =>
      fetchWithAuth<{ success: true; data: unknown }>(`/aitools/tasks/${taskId}`, {}, token),
    history: (params: { page?: number; limit?: number; status?: string }, token: string) => {
      const q = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]),
      );
      return fetchWithAuth<{ success: true; data: unknown[]; meta: unknown }>(
        `/aitools/tasks/history?${q}`,
        {},
        token,
      );
    },
  },
  credits: {
    balance: (token: string) =>
      fetchWithAuth<{ success: true; data: { credits: number } }>('/credits/balance', {}, token),
    transactions: (token: string) =>
      fetchWithAuth<{ success: true; data: unknown[] }>('/credits/transactions', {}, token),
  },
};
