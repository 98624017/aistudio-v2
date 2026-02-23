import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';

interface AuthGuardProps {
  readonly children: ReactNode;
}

/**
 * Protects routes from unauthenticated access.
 * Shows loading spinner during auth check,
 * triggers login redirect if not authenticated.
 */
export function AuthGuard({ children }: AuthGuardProps): ReactNode {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-full min-h-64 items-center justify-center" aria-label="Checking authentication">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          <p className="text-sm text-gray-400">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    login();
    return null;
  }

  return <>{children}</>;
}
