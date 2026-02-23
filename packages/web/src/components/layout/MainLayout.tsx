import { Outlet } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';

/** Main layout with sticky header, scrollable content area, and footer */
export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-surface)]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
