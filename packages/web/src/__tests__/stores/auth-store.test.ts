import { describe, it, expect } from 'vitest';
import { useAuthStore } from '../../stores/auth-store';

describe('useAuthStore', () => {
  it('has initial state', () => {
    const state = useAuthStore.getState();
    expect(state.credits).toBe(0);
    expect(state.userId).toBeNull();
  });

  it('setCredits updates credits', () => {
    useAuthStore.getState().setCredits(500);
    expect(useAuthStore.getState().credits).toBe(500);
  });

  it('setUserId updates userId', () => {
    useAuthStore.getState().setUserId('user-123');
    expect(useAuthStore.getState().userId).toBe('user-123');
  });

  it('setUserId can clear userId', () => {
    useAuthStore.getState().setUserId('user-123');
    useAuthStore.getState().setUserId(null);
    expect(useAuthStore.getState().userId).toBeNull();
  });
});
