import type { ReactNode } from 'react';
import type { ToolStage } from '../stores/create-tool-store';

interface ToolShellProps {
  readonly stage: ToolStage;
  readonly title: string;
  readonly description?: string;
  readonly isProcessing: boolean;
  readonly error: string | null;
  readonly onDismissError: () => void;
  readonly children: ReactNode;
}

/**
 * Unified tool shell that wraps every AI tool page.
 * Provides header, error banner, and stage-aware layout.
 */
export function ToolShell({
  title,
  description,
  isProcessing,
  error,
  onDismissError,
  children,
}: ToolShellProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-gray-400">{description}</p>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3">
          <p className="text-sm text-red-300">{error}</p>
          <button
            type="button"
            onClick={onDismissError}
            className="text-red-400 hover:text-red-300"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Processing overlay */}
      {isProcessing && (
        <div className="flex items-center gap-3 rounded-lg border border-brand-500/30 bg-brand-900/20 px-4 py-3">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
          <p className="text-sm text-brand-300">Generating... please wait</p>
        </div>
      )}

      {/* Tool content */}
      {children}
    </div>
  );
}
