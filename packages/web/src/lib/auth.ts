import { useAuth0 } from '@auth0/auth0-react';

/** Configured API audience for access tokens */
const AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE ?? '';

/**
 * Get a fresh access token for API requests.
 * Must be called inside a React component or hook.
 */
export function useAccessToken() {
  const { getAccessTokenSilently } = useAuth0();
  return () => getAccessTokenSilently({ authorizationParams: { audience: AUDIENCE } });
}
