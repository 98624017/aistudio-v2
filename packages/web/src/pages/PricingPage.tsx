export function PricingPage() {
  const plans = [
    {
      name: 'Starter',
      price: '$9.99',
      credits: 500,
      features: ['500 credits/month', 'All 15 AI tools', 'Standard queue', 'Email support'],
    },
    {
      name: 'Pro',
      price: '$19.99',
      credits: 1500,
      features: ['1500 credits/month', 'All 15 AI tools', 'Priority queue', 'Chat support', 'HD outputs'],
      featured: true,
    },
    {
      name: 'Unlimited',
      price: '$29.99',
      credits: 5000,
      features: ['5000 credits/month', 'All 15 AI tools', 'Priority queue', 'Dedicated support', 'HD outputs', 'API access'],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-white">Simple Pricing</h1>
        <p className="mt-3 text-gray-400">Start free, upgrade when you need more.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-6 ${
              plan.featured
                ? 'border-brand-500 bg-brand-900/20 shadow-lg shadow-brand-500/10'
                : 'border-[var(--color-border)] bg-[var(--color-surface-2)]'
            }`}
          >
            {plan.featured && (
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-400">
                Most Popular
              </div>
            )}
            <h2 className="text-xl font-bold text-white">{plan.name}</h2>
            <div className="my-4">
              <span className="text-4xl font-bold text-white">{plan.price}</span>
              <span className="text-gray-400">/month</span>
            </div>
            <ul className="mb-6 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-brand-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <button
              className={`w-full rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                plan.featured
                  ? 'bg-brand-600 text-white hover:bg-brand-500'
                  : 'border border-[var(--color-border)] text-gray-300 hover:border-brand-500 hover:text-white'
              }`}
            >
              Get {plan.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
