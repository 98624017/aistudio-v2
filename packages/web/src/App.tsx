import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Outlet } from 'react-router';

/** Root App component — sets up theme and renders router outlet */
export function App(): ReactNode {
  useEffect(() => {
    // Enforce dark color scheme
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  return <Outlet />;
}
