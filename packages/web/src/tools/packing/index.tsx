import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { useStore } from './store';

const PRODUCT_TYPE_PRESETS = [
  { id: 'box', name: 'Box' },
  { id: 'bottle', name: 'Bottle' },
  { id: 'can', name: 'Can' },
  { id: 'bag', name: 'Bag' },
  { id: 'tube', name: 'Tube' },
  { id: 'pouch', name: 'Pouch' },
];

const STYLE_PRESETS = [
  { id: 'minimal', name: 'Minimal' },
  { id: 'luxury', name: 'Luxury' },
  { id: 'playful', name: 'Playful' },
  { id: 'eco', name: 'Eco' },
];

export function PackingTool() {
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
    if (store.userImages.length === 0) {
      store.setError('Please upload a 2D template image.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'packing',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: `${store.settings.productType} ${store.settings.style}`,
      images: [...store.userImages],
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="Packaging Designer"
      description="Transform 2D templates into realistic 3D packaging mockups"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          <img
            src={store.generatedImage}
            alt="Packaging Result"
            className="max-w-full rounded-xl"
          />
          <div className="flex gap-3">
            <a
              href={store.generatedImage}
              download
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white hover:bg-brand-500"
            >
              Download
            </a>
            <button
              type="button"
              onClick={() => store.reset()}
              className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm text-gray-300 hover:text-white"
            >
              New Generation
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 2D template upload */}
          <ImageUploader
            label="Upload 2D Template"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Product type selection */}
          <PresetGrid
            label="Product Type"
            presets={PRODUCT_TYPE_PRESETS}
            selected={store.settings.productType}
            onSelect={(id) => store.updateSettings({ productType: id })}
            columns={3}
          />

          {/* Style selection */}
          <PresetGrid
            label="Design Style"
            presets={STYLE_PRESETS}
            selected={store.settings.style}
            onSelect={(id) => store.updateSettings({ style: id })}
            columns={4}
          />

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Generate Packaging'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
