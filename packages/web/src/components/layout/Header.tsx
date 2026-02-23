import { useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../stores/auth-store';

/** 导航链接配置 */
const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/aitools', label: 'AI Tools' },
  { to: '/community', label: 'Community' },
  { to: '/pricing', label: 'Pricing' },
] as const;

export function Header() {
  const { isAuthenticated, login, logout, user } = useAuth();
  const credits = useAuthStore((s) => s.credits);
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /** 点击导航链接后关闭移动端菜单 */
  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-surface-2)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-white">
          <span className="text-2xl">✨</span>
          <span>AIStudio</span>
        </Link>

        {/* 桌面端导航 - md 及以上显示 */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                location.pathname === to
                  ? 'bg-brand-500/20 text-brand-300'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* 右侧区域：用户信息 + 移动端汉堡按钮 */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/history"
                className="hidden rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm text-gray-300 hover:border-brand-500 hover:text-white sm:block"
              >
                💎 {credits} credits
              </Link>
              <button
                onClick={logout}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-medium text-white"
                title={user?.email}
                aria-label="Logout"
              >
                {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
              </button>
            </>
          ) : (
            <button
              onClick={login}
              className="rounded-md bg-brand-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-500"
            >
              Sign In
            </button>
          )}

          {/* 移动端汉堡菜单按钮 - md 以下显示 */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-400 hover:text-white md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              /* 关闭图标 (X) */
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              /* 汉堡图标 */
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* 移动端下拉导航菜单 */}
      {mobileMenuOpen && (
        <nav className="border-t border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={closeMobileMenu}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${
                  location.pathname === to
                    ? 'bg-brand-500/20 text-brand-300'
                    : 'text-gray-400 hover:bg-[var(--color-surface)] hover:text-white'
                }`}
              >
                {label}
              </Link>
            ))}

            {/* 移动端显示积分信息（桌面端在顶栏已显示） */}
            {isAuthenticated && (
              <Link
                to="/history"
                onClick={closeMobileMenu}
                className="rounded-md px-3 py-2 text-sm text-gray-400 hover:bg-[var(--color-surface)] hover:text-white sm:hidden"
              >
                💎 {credits} credits
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
