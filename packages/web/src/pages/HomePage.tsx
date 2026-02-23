import { Link } from 'react-router';
import { TOOLS } from '@aistudio/shared';

export function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      {/* Hero */}
      <section className="mb-20 text-center">
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-white">
          AI Creative Tools
          <br />
          <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
            At Your Fingertips
          </span>
        </h1>
        <p className="mx-auto mb-8 max-w-xl text-lg text-gray-400">
          15 powerful AI generation tools — from animated GIFs to PBR materials.
          Create, transform, and inspire with the power of AI.
        </p>
        <Link
          to="/aitools"
          className="inline-block rounded-xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-brand-500 hover:shadow-brand-500/25"
        >
          Start Creating Free →
        </Link>
      </section>

      {/* Tool Grid */}
      <section>
        <h2 className="mb-8 text-center text-2xl font-semibold text-white">
          {TOOLS.length} AI Creation Tools
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {TOOLS.map((tool) => (
            <Link
              key={tool.id}
              to={`/aitools?tool=${tool.id}`}
              className="group flex flex-col items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-4 text-center transition-all hover:-translate-y-0.5 hover:border-brand-500/50 hover:shadow-lg"
            >
              <span className="text-3xl">{tool.icon}</span>
              <span className="text-sm font-medium text-white">{tool.name}</span>
              <span className="text-xs text-gray-500 line-clamp-2">{tool.description}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mt-20 text-center">
        <h2 className="mb-12 text-2xl font-semibold text-white">How It Works</h2>
        <div className="grid gap-8 sm:grid-cols-3">
          {[
            { step: '1', title: 'Choose a Tool', desc: 'Pick from 15 AI creation tools' },
            { step: '2', title: 'Describe Your Vision', desc: 'Enter a prompt or upload images' },
            { step: '3', title: 'Download & Share', desc: 'Get stunning AI-generated results' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="flex flex-col items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">
                {step}
              </div>
              <h3 className="font-semibold text-white">{title}</h3>
              <p className="text-sm text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
