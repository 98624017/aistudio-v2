interface ParameterOption {
  readonly value: string;
  readonly label: string;
  readonly icon?: string;
}

interface ParameterSelectorProps {
  readonly label: string;
  readonly options: readonly ParameterOption[];
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly columns?: 2 | 3 | 4;
}

/**
 * Generic parameter selector: card grid for style/scene/lighting choices.
 */
export function ParameterSelector({ label, options, value, onChange, columns = 3 }: ParameterSelectorProps) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
  }[columns];

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-300">{label}</p>
      <div className={`grid gap-2 ${gridCols}`}>
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-lg border px-3 py-2 text-center text-sm transition-all ${
              value === opt.value
                ? 'border-brand-500 bg-brand-900/30 text-brand-300'
                : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-white'
            }`}
          >
            {opt.icon && <span className="mr-1">{opt.icon}</span>}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Slider parameter */
interface SliderProps {
  readonly label: string;
  readonly value: number;
  readonly onChange: (v: number) => void;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly unit?: string;
}

export function ParameterSlider({ label, value, onChange, min, max, step = 1, unit = '' }: SliderProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-300">{label}</p>
        <span className="text-xs text-brand-400">
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--color-surface-3)] accent-brand-500"
      />
    </div>
  );
}
