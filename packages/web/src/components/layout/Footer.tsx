import { Link } from 'react-router';

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface-2)] py-8">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-gray-500">© 2026 AIStudio. All rights reserved.</p>
          <nav className="flex gap-4 text-sm text-gray-500">
            <Link to="/pricing" className="hover:text-white">Pricing</Link>
            <Link to="/community" className="hover:text-white">Community</Link>
            <a href="mailto:support@aistudio.app" className="hover:text-white">Support</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
