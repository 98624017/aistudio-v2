import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { ParameterSelector } from '../../components/shared/ParameterSelector';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const FRAME_COUNT_OPTIONS = [
  { value: '4', label: '4 frames' },
  { value: '6', label: '6 frames' },
  { value: '9', label: '9 frames' },
  { value: '12', label: '12 frames' },
];

const DURATION_OPTIONS = [
  { value: '50', label: '50ms (Fast)' },
  { value: '100', label: '100ms' },
  { value: '200', label: '200ms' },
  { value: '300', label: '300ms (Slow)' },
];

export function GifTool() {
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
    if (!store.settings.prompt.trim()) {
      store.setError('Please enter a text prompt.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'gif',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.prompt,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="GIF Animation"
      description="Generate sprite sheet animations from text prompts"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="gif" />
      ) : (
        <div className="space-y-6">
          {/* Reference image upload (optional) */}
          <ImageUploader
            label="Reference Image (optional)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Text prompt */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Text Prompt
            </label>
            <textarea
              value={store.settings.prompt}
              onChange={(e) => store.updateSettings({ prompt: e.target.value })}
              placeholder="Describe the character or subject for the animation..."
              rows={3}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Animation description */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Animation Description
            </label>
            <textarea
              value={store.settings.animationDescription}
              onChange={(e) =>
                store.updateSettings({ animationDescription: e.target.value })
              }
              placeholder="Describe the animation motion (e.g., walking cycle, waving hand)..."
              rows={2}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Sprite sheet config */}
          <div className="grid grid-cols-2 gap-4">
            <ParameterSelector
              label="Frame Count"
              options={FRAME_COUNT_OPTIONS}
              value={String(store.settings.frameCount)}
              onChange={(v) => store.updateSettings({ frameCount: Number(v) })}
              columns={2}
            />
            <ParameterSelector
              label="Frame Duration"
              options={DURATION_OPTIONS}
              value={String(store.settings.frameDuration)}
              onChange={(v) =>
                store.updateSettings({ frameDuration: Number(v) })
              }
              columns={2}
            />
          </div>

          {/* Generate button */}
          <CreditGuard cost={10}>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSubmitting || store.isProcessing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Generate GIF'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
