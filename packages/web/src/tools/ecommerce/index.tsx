import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const IMAGE_TYPE_PRESETS = [
  { id: 'hero', name: 'Hero Banner' },
  { id: 'lifestyle', name: 'Lifestyle' },
  { id: 'detail', name: 'Detail Shot' },
  { id: 'catalog', name: 'Catalog' },
  { id: 'social', name: 'Social Media' },
  { id: 'ad', name: 'Ad Creative' },
] as const;

const BACKGROUND_PRESETS = [
  { id: 'gradient', name: 'Gradient' },
  { id: 'solid', name: 'Solid Color' },
  { id: 'studio', name: 'Studio' },
  { id: 'lifestyle', name: 'Lifestyle Scene' },
  { id: 'transparent', name: 'Transparent' },
  { id: 'abstract', name: 'Abstract' },
] as const;

const COLOR_SCHEME_PRESETS = [
  { id: 'auto', name: 'Auto' },
  { id: 'warm', name: 'Warm' },
  { id: 'cool', name: 'Cool' },
  { id: 'neutral', name: 'Neutral' },
  { id: 'vibrant', name: 'Vibrant' },
  { id: 'monochrome', name: 'Monochrome' },
] as const;

export function EcommerceTool() {
  const store = useStore();
  const { generate, isSubmitting } = useToolGenerate();

  useTaskPoller({
    taskId: store.taskId,
    onSuccess: (result) => {
      store.setGeneratedImage((result as any).result?.url ?? null);
      store.setStage('result');
      store.setProcessing(false);
    },
    onError: (err) => {
      store.setError(err);
      store.setProcessing(false);
    },
  });

  const handleGenerate = async () => {
    if (!store.settings.productName.trim()) {
      store.setError('Please enter a product name.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'ecommerce',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.productName,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="E-commerce Image"
      description="Generate professional product images for your e-commerce store"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="ecommerce" />
      ) : (
        <div className="space-y-6">
          {/* Product image upload */}
          <ImageUploader
            label="Product Image (optional)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={3}
          />

          {/* Product name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Product Name</label>
            <input
              type="text"
              value={store.settings.productName}
              onChange={(e) => store.updateSettings({ productName: e.target.value })}
              placeholder="e.g. Premium Wireless Headphones"
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Headline */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Headline</label>
            <input
              type="text"
              value={store.settings.headline}
              onChange={(e) => store.updateSettings({ headline: e.target.value })}
              placeholder="e.g. Hear the Difference"
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Features */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Product Features</label>
            <textarea
              value={store.settings.features}
              onChange={(e) => store.updateSettings({ features: e.target.value })}
              placeholder="Key features or selling points..."
              rows={2}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Image type */}
          <PresetGrid
            label="Image Type"
            presets={IMAGE_TYPE_PRESETS}
            selected={store.settings.imageType}
            onSelect={(id) => store.updateSettings({ imageType: id })}
            columns={3}
          />

          {/* Background style */}
          <PresetGrid
            label="Background Style"
            presets={BACKGROUND_PRESETS}
            selected={store.settings.backgroundStyle}
            onSelect={(id) => store.updateSettings({ backgroundStyle: id })}
            columns={3}
          />

          {/* Color scheme */}
          <PresetGrid
            label="Color Scheme"
            presets={COLOR_SCHEME_PRESETS}
            selected={store.settings.colorScheme}
            onSelect={(id) => store.updateSettings({ colorScheme: id })}
            columns={3}
          />

          {/* Generate */}
          <CreditGuard cost={10}>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSubmitting || store.isProcessing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Generate Image'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
