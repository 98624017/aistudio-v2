import { useState } from 'react';

interface ResultViewerProps {
  readonly imageUrl?: string;
  readonly text?: string;
  readonly toolType: string;
  readonly onShare?: () => void;
}

/**
 * Result viewer with zoom, download, and share actions.
 */
export function ResultViewer({ imageUrl, text, toolType, onShare }: ResultViewerProps) {
  const [zoomed, setZoomed] = useState(false);

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `aistudio-${toolType}-${Date.now()}.png`;
    a.click();
  };

  if (!imageUrl && !text) {
    return null;
  }

  return (
    <div className="space-y-4">
      {imageUrl && (
        <div className="relative overflow-hidden rounded-xl border border-[var(--color-border)]">
          <img
            src={imageUrl}
            alt={`AI generated ${toolType} result`}
            className={`w-full cursor-zoom-in transition-transform duration-300 ${
              zoomed ? 'scale-150 cursor-zoom-out' : ''
            }`}
            onClick={() => setZoomed(!zoomed)}
          />
        </div>
      )}

      {text && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-4">
          <pre className="whitespace-pre-wrap text-sm text-gray-300">{text}</pre>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        {imageUrl && (
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm text-gray-300 transition-colors hover:border-brand-500 hover:text-white"
          >
            ⬇️ Download
          </button>
        )}
        {onShare && (
          <button
            onClick={onShare}
            className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-500"
          >
            🌐 Share
          </button>
        )}
      </div>
    </div>
  );
}
