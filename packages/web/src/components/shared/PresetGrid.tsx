interface PresetItem {
  readonly id: string;
  readonly name: string;
  readonly nameZh?: string;
  readonly preview?: string;
  readonly description?: string;
}

interface PresetGridProps {
  readonly label: string;
  readonly presets: readonly PresetItem[];
  readonly selected: string | null;
  readonly onSelect: (id: string) => void;
  readonly columns?: 2 | 3 | 4;
}

/**
 * Preset selection grid: displays named presets with optional preview images.
 */
export function PresetGrid({ label, presets, selected, onSelect, columns = 3 }: PresetGridProps) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
  }[columns];

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-300">{label}</p>
      <div className={`grid gap-2 ${gridCols}`}>
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={`group overflow-hidden rounded-xl border text-left transition-all ${
              selected === preset.id
                ? 'border-brand-500 bg-brand-900/20 ring-1 ring-brand-500/30'
                : 'border-[var(--color-border)] hover:border-brand-500/50'
            }`}
          >
            {preset.preview && (
              <div className="aspect-video overflow-hidden bg-[var(--color-surface-3)]">
                <img
                  src={preset.preview}
                  alt={preset.name}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
            )}
            <div className="p-2">
              <p className={`text-xs font-medium ${
                selected === preset.id ? 'text-brand-300' : 'text-gray-300'
              }`}>
                {preset.name}
              </p>
              {preset.description && (
                <p className="mt-0.5 text-[10px] text-gray-500 line-clamp-2">{preset.description}</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
