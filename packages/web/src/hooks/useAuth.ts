import { useAuth0 } from '@auth0/auth0-react';
import type { ReactNode } from 'react';

interface UseAuthReturn {
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
  readonly user: { sub?: string; email?: string; name?: string; picture?: string } | undefined;
  readonly login: () => void;
  readonly logout: () => void;
  readonly getAccessToken: () => Promise<string>;
}

const AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE ?? '';

/**
 * Unified auth hook wrapping Auth0's useAuth0.
 * Provides simplified login/logout and token retrieval.
 */
export function useAuth(): UseAuthReturn {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout: auth0Logout, getAccessTokenSilently } = useAuth0();

  return {
    isAuthenticated,
    isLoading,
    user,
    login: () => loginWithRedirect({ authorizationParams: { audience: AUDIENCE } }),
    logout: () => auth0Logout({ logoutParams: { returnTo: window.location.origin } }),
    getAccessToken: () => getAccessTokenSilently({ authorizationParams: { audience: AUDIENCE } }),
  };
}
