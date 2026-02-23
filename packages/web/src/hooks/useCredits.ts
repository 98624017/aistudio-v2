import { useAuth } from './useAuth';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/auth-store';
import { useCallback, useEffect } from 'react';

/**
 * Hook for credits operations.
 * Fetches balance on mount and provides refresh/check methods.
 */
export function useCredits() {
  const { getAccessToken, isAuthenticated } = useAuth();
  const credits = useAuthStore((s) => s.credits);
  const setCredits = useAuthStore((s) => s.setCredits);

  const refresh = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const res = await api.credits.balance(token);
      setCredits(res.data.credits);
    } catch {
      // Silently fail — credits may not be available yet
    }
  }, [getAccessToken, setCredits]);

  useEffect(() => {
    if (isAuthenticated) {
      void refresh();
    }
  }, [isAuthenticated, refresh]);

  const hasEnough = (cost: number) => credits >= cost;

  return { credits, refresh, hasEnough };
}
