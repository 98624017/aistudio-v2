import { Link, useSearchParams } from 'react-router';
import { TOOLS } from '@aistudio/shared';

export function Sidebar() {
  const [searchParams] = useSearchParams();
  const activeTool = searchParams.get('tool') ?? TOOLS[0]?.id;

  return (
    <aside className="w-60 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface-2)]">
      <nav className="flex flex-col gap-0.5 p-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.id}
            to={`/aitools?tool=${tool.id}`}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
              activeTool === tool.id
                ? 'bg-brand-500/20 text-brand-300'
                : 'text-gray-400 hover:bg-[var(--color-surface-3)] hover:text-white'
            }`}
          >
            <span className="text-base">{tool.icon}</span>
            <span className="truncate">{tool.name}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
