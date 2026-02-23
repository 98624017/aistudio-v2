export function CommunityPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Community Gallery</h1>
        <select className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-1.5 text-sm text-gray-300">
          <option value="latest">Latest</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      {/* Placeholder masonry grid */}
      <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className="mb-4 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)]"
          >
            <div
              className="bg-gradient-to-br from-brand-900/40 to-purple-900/40"
              style={{ height: `${180 + (i % 3) * 60}px` }}
            />
            <div className="p-3">
              <p className="text-xs text-gray-500">AI Generated · gif</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
