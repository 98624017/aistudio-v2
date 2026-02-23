import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

// Mock useAuth before importing component
vi.mock('../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

import { AuthGuard } from '../../components/shared/AuthGuard';
import { useAuth } from '../../hooks/useAuth';

describe('AuthGuard', () => {
  it('shows loading state while checking auth', () => {
    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      user: undefined,
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(),
    });

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>,
    );

    expect(screen.getByLabelText('Checking authentication')).toBeDefined();
    expect(screen.queryByText('Protected Content')).toBeNull();
  });

  it('renders children when authenticated', () => {
    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { sub: 'user-1', email: 'test@test.com' },
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(),
    });

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>,
    );

    expect(screen.getByText('Protected Content')).toBeDefined();
  });

  it('calls login when not authenticated', () => {
    const mockLogin = vi.fn();
    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: undefined,
      login: mockLogin,
      logout: vi.fn(),
      getAccessToken: vi.fn(),
    });

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>,
    );

    expect(mockLogin).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Protected Content')).toBeNull();
  });
});
