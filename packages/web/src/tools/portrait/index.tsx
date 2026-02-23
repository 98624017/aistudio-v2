import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const STYLE_PRESETS = [
  { id: 'cinematic', name: 'Cinematic' },
  { id: 'editorial', name: 'Editorial' },
  { id: 'vintage', name: 'Vintage' },
  { id: 'studio', name: 'Studio' },
  { id: 'natural', name: 'Natural' },
  { id: 'dramatic', name: 'Dramatic' },
] as const;

const CATEGORY_PRESETS = [
  { id: 'headshot', name: 'Headshot' },
  { id: 'full-body', name: 'Full Body' },
  { id: 'profile', name: 'Profile' },
  { id: 'artistic', name: 'Artistic' },
] as const;

export function PortraitTool() {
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
      store.setError('Please upload a portrait photo.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'portrait',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: `${store.settings.style} ${store.settings.category}`,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="AI Portrait"
      description="Transform your photos into professional portraits with AI"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="portrait" />
      ) : (
        <div className="space-y-6">
          {/* Photo upload */}
          <ImageUploader
            label="Upload Your Photo"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Style selection */}
          <PresetGrid
            label="Portrait Style"
            presets={STYLE_PRESETS}
            selected={store.settings.style}
            onSelect={(id) => store.updateSettings({ style: id })}
            columns={3}
          />

          {/* Category selection */}
          <PresetGrid
            label="Category"
            presets={CATEGORY_PRESETS}
            selected={store.settings.category}
            onSelect={(id) => store.updateSettings({ category: id })}
            columns={4}
          />

          {/* Generate */}
          <CreditGuard cost={10}>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSubmitting || store.isProcessing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Generate Portrait'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
