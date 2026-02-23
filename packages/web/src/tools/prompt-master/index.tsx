import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { useStore } from './store';

const MAX_TEXT_LENGTH = 6000;

export function PromptMasterTool() {
  const store = useStore();
  const { generate, isSubmitting } = useToolGenerate();

  useTaskPoller({
    taskId: store.taskId,
    onSuccess: (result) => {
      const text = (result as any).result?.text ?? null;
      const url = (result as any).result?.url ?? null;
      store.setGeneratedImage(url ?? text);
      store.setStage('result');
      store.setProcessing(false);
    },
    onError: (err) => {
      store.setError(err);
      store.setProcessing(false);
    },
  });

  const handleGenerate = async () => {
    if (store.settings.mode === 'text' && !store.settings.inputText.trim()) {
      store.setError('Please enter some text to analyze.');
      return;
    }
    if (store.settings.mode === 'image' && store.userImages.length === 0) {
      store.setError('Please upload an image to analyze.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'prompt-master',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.mode === 'text' ? store.settings.inputText : undefined,
      images: store.settings.mode === 'image' && store.userImages.length > 0
        ? [...store.userImages]
        : undefined,
    });
    if (taskId) store.setTaskId(taskId);
  };

  const remainingChars = MAX_TEXT_LENGTH - store.settings.inputText.length;

  return (
    <ToolShell
      stage={store.stage}
      title="Prompt Master"
      description="Analyze and enhance prompts with color-coded segment breakdown"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          {/* Results display area with color-coded segments */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-6">
            <h3 className="mb-3 text-sm font-semibold text-gray-200">Analysis Result</h3>
            <div className="space-y-3">
              {store.generatedImage.startsWith('http') ? (
                <img
                  src={store.generatedImage}
                  alt="Analysis Result"
                  className="max-w-full rounded-xl"
                />
              ) : (
                <div className="space-y-2">
                  {store.generatedImage.split('\n').map((segment, i) => {
                    const colors = [
                      'bg-blue-900/30 border-blue-500/30 text-blue-200',
                      'bg-emerald-900/30 border-emerald-500/30 text-emerald-200',
                      'bg-amber-900/30 border-amber-500/30 text-amber-200',
                      'bg-purple-900/30 border-purple-500/30 text-purple-200',
                      'bg-rose-900/30 border-rose-500/30 text-rose-200',
                      'bg-cyan-900/30 border-cyan-500/30 text-cyan-200',
                    ];
                    const colorClass = colors[i % colors.length];
                    return segment.trim() ? (
                      <div
                        key={i}
                        className={`rounded-lg border px-3 py-2 text-sm ${colorClass}`}
                      >
                        {segment}
                      </div>
                    ) : null;
                  })}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                if (store.generatedImage) {
                  void navigator.clipboard.writeText(store.generatedImage);
                }
              }}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white hover:bg-brand-500"
            >
              Copy Result
            </button>
            <button
              type="button"
              onClick={() => store.reset()}
              className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm text-gray-300 hover:text-white"
            >
              New Analysis
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Mode toggle */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Input Mode</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => store.updateSettings({ mode: 'text' })}
                className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                  store.settings.mode === 'text'
                    ? 'border-brand-500 bg-brand-900/20 text-brand-300'
                    : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-gray-300'
                }`}
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => store.updateSettings({ mode: 'image' })}
                className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                  store.settings.mode === 'image'
                    ? 'border-brand-500 bg-brand-900/20 text-brand-300'
                    : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-gray-300'
                }`}
              >
                Image
              </button>
            </div>
          </div>

          {/* Text mode: textarea */}
          {store.settings.mode === 'text' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-300">
                  Input Text
                </label>
                <span
                  className={`text-xs tabular-nums ${
                    remainingChars < 200 ? 'text-amber-400' : 'text-gray-500'
                  }`}
                >
                  {remainingChars.toLocaleString()} chars remaining
                </span>
              </div>
              <textarea
                value={store.settings.inputText}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_TEXT_LENGTH) {
                    store.updateSettings({ inputText: e.target.value });
                  }
                }}
                placeholder="Paste or type your prompt text here for analysis..."
                rows={8}
                maxLength={MAX_TEXT_LENGTH}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
              />
            </div>
          )}

          {/* Image mode: uploader */}
          {store.settings.mode === 'image' && (
            <ImageUploader
              label="Upload Image for Analysis"
              onChange={(imgs) => store.setUserImages(imgs)}
              maxImages={1}
            />
          )}

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Analyze Prompt'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
