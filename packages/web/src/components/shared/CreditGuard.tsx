import type { ReactNode } from 'react';
import { useCredits } from '../../hooks/useCredits';

interface CreditGuardProps {
  readonly cost: number;
  readonly children: ReactNode;
  readonly onInsufficientCredits?: () => void;
}

/**
 * Guards actions behind a credits check.
 * Shows a prompt to purchase credits if balance is insufficient.
 */
export function CreditGuard({ cost, children, onInsufficientCredits }: CreditGuardProps) {
  const { credits, hasEnough } = useCredits();

  if (hasEnough(cost)) {
    return <>{children}</>;
  }

  return (
    <div className="rounded-xl border border-yellow-500/30 bg-yellow-900/10 p-6 text-center">
      <p className="text-lg font-semibold text-yellow-300">Insufficient Credits</p>
      <p className="mt-2 text-sm text-gray-400">
        This action costs <span className="font-medium text-white">{cost}</span> credits.
        You have <span className="font-medium text-white">{credits}</span>.
      </p>
      <button
        onClick={onInsufficientCredits}
        className="mt-4 rounded-lg bg-brand-600 px-6 py-2 text-sm font-semibold text-white hover:bg-brand-500"
      >
        Get More Credits
      </button>
    </div>
  );
}
