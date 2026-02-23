import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const STYLE_OPTIONS = [
  { value: 'modern', label: 'Modern' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'magazine', label: 'Magazine' },
  { value: 'playful', label: 'Playful' },
  { value: 'elegant', label: 'Elegant' },
  { value: 'bold', label: 'Bold' },
] as const;

export function XiaohongshuTool() {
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
    if (!store.settings.topic.trim()) {
      store.setError('Please enter a topic.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'xiaohongshu',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.topic,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="Xiaohongshu Post"
      description="Generate eye-catching Xiaohongshu (RedNote) post images"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="xiaohongshu" />
      ) : (
        <div className="space-y-6">
          {/* Reference images */}
          <ImageUploader
            label="Reference Images (optional)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={5}
          />

          {/* Topic textarea */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Topic / Content</label>
            <textarea
              value={store.settings.topic}
              onChange={(e) => store.updateSettings({ topic: e.target.value })}
              placeholder="Describe your post topic, e.g. Top 10 cafes in Shanghai with aesthetic vibes..."
              rows={4}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Page count */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Number of Pages
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={5}
                value={store.settings.pageCount}
                onChange={(e) => {
                  const val = Math.min(5, Math.max(1, Number(e.target.value) || 1));
                  store.updateSettings({ pageCount: val });
                }}
                className="w-24 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 focus:border-brand-500 focus:outline-none"
              />
              <span className="text-xs text-gray-500">1 - 5 pages</span>
            </div>
          </div>

          {/* Style selector */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Style</p>
            <div className="grid grid-cols-3 gap-2">
              {STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => store.updateSettings({ style: opt.value })}
                  className={`rounded-lg border px-3 py-2 text-center text-sm transition-all ${
                    store.settings.style === opt.value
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
              {isSubmitting ? 'Submitting...' : 'Generate Post'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
