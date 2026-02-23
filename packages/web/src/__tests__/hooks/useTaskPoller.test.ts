import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock useAuth
vi.mock('../../hooks/useAuth', () => ({
  useAuth: vi.fn().mockReturnValue({
    getAccessToken: vi.fn().mockResolvedValue('test-token'),
  }),
}));

// Mock api
vi.mock('../../lib/api', () => ({
  api: {
    tasks: {
      poll: vi.fn(),
    },
  },
}));

import { useTaskPoller } from '../../hooks/useTaskPoller';
import { api } from '../../lib/api';

describe('useTaskPoller', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('polls and returns SUCCESS result', async () => {
    const successData = {
      id: 'task-1',
      status: 'SUCCESS',
      progress: 100,
      result: { url: 'https://r2.example.com/img.png' },
    };

    vi.mocked(api.tasks.poll).mockResolvedValue({
      success: true as const,
      data: successData,
    });

    const onSuccess = vi.fn();

    const { result } = renderHook(() =>
      useTaskPoller({ taskId: 'task-1', onSuccess }),
    );

    expect(result.current.status).toBe('PENDING');

    // Advance past initial 1s delay
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });

    expect(api.tasks.poll).toHaveBeenCalledWith('task-1', 'test-token');
    expect(onSuccess).toHaveBeenCalledWith(successData);
    expect(result.current.status).toBe('SUCCESS');
  });

  it('calls onError when task fails', async () => {
    const failedData = {
      id: 'task-2',
      status: 'FAILED',
      progress: 0,
      error: 'AI generation failed',
    };

    vi.mocked(api.tasks.poll).mockResolvedValue({
      success: true as const,
      data: failedData,
    });

    const onError = vi.fn();

    renderHook(() =>
      useTaskPoller({ taskId: 'task-2', onError }),
    );

    await act(async () => {
      vi.advanceTimersByTime(1100);
    });

    expect(onError).toHaveBeenCalledWith('AI generation failed');
  });

  it('does not poll when taskId is null', async () => {
    renderHook(() =>
      useTaskPoller({ taskId: null }),
    );

    await act(async () => {
      vi.advanceTimersByTime(5000);
    });

    expect(api.tasks.poll).not.toHaveBeenCalled();
  });
});
