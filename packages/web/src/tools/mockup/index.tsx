import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const TEMPLATE_PRESETS = [
  { id: 'phone', name: 'Phone' },
  { id: 'laptop', name: 'Laptop' },
  { id: 'tshirt', name: 'T-Shirt' },
  { id: 'mug', name: 'Mug' },
  { id: 'poster', name: 'Poster' },
  { id: 'book', name: 'Book' },
  { id: 'card', name: 'Card' },
  { id: 'packaging', name: 'Packaging' },
] as const;

const RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
] as const;

export function MockupTool() {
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
      store.setError('Please upload a design image.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'mockup',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.template,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="Mockup Generator"
      description="Place your designs on realistic product mockups"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="mockup" />
      ) : (
        <div className="space-y-6">
          {/* Design upload */}
          <ImageUploader
            label="Upload Your Design"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Template selection */}
          <PresetGrid
            label="Mockup Template"
            presets={TEMPLATE_PRESETS}
            selected={store.settings.template}
            onSelect={(id) => store.updateSettings({ template: id })}
            columns={4}
          />

          {/* Ratio */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Output Ratio</p>
            <div className="flex gap-2">
              {RATIO_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => store.updateSettings({ ratio: opt.value })}
                  className={`rounded-lg border px-4 py-2 text-sm transition-all ${
                    store.settings.ratio === opt.value
                      ? 'border-brand-500 bg-brand-900/30 text-brand-300'
                      : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate */}
          <CreditGuard cost={10}>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSubmitting || store.isProcessing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Generate Mockup'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
