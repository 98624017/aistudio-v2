import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { useStore } from './store';

const STYLE_PRESETS = [
  { id: 'gaming', name: 'Gaming' },
  { id: 'tech', name: 'Tech' },
  { id: 'vlog', name: 'Vlog' },
  { id: 'tutorial', name: 'Tutorial' },
  { id: 'review', name: 'Review' },
  { id: 'music', name: 'Music' },
];

export function CoverMakerTool() {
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
    if (!store.settings.title.trim()) {
      store.setError('Please enter a title for the cover.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'cover-maker',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.title,
      images: store.userImages.length > 0 ? [...store.userImages] : undefined,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="Cover Maker"
      description="Create eye-catching thumbnail and cover images for videos and content"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          <img
            src={store.generatedImage}
            alt="Cover Result"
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
          {/* Screenshot / image upload */}
          <ImageUploader
            label="Upload Screenshot or Image"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={3}
          />

          {/* Style selection */}
          <PresetGrid
            label="Cover Style"
            presets={STYLE_PRESETS}
            selected={store.settings.style}
            onSelect={(id) => store.updateSettings({ style: id })}
            columns={3}
          />

          {/* Title input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Title</label>
            <input
              type="text"
              value={store.settings.title}
              onChange={(e) => store.updateSettings({ title: e.target.value })}
              placeholder="Enter cover title..."
              maxLength={80}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Subtitle input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Subtitle (optional)
            </label>
            <input
              type="text"
              value={store.settings.subtitle}
              onChange={(e) => store.updateSettings({ subtitle: e.target.value })}
              placeholder="Enter subtitle or tagline..."
              maxLength={120}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Generate Cover'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
