import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const STYLE_PRESETS = [
  { id: 'cute', name: 'Cute' },
  { id: 'cartoon', name: 'Cartoon' },
  { id: 'pixel', name: 'Pixel Art' },
  { id: 'watercolor', name: 'Watercolor' },
  { id: 'sketch', name: 'Sketch' },
  { id: 'emoji', name: 'Emoji' },
  { id: '3d', name: '3D' },
  { id: 'flat', name: 'Flat' },
] as const;

const COLOR_OPTIONS = [
  { value: '#1a1a2e', label: 'Dark Navy' },
  { value: '#2d1b69', label: 'Purple' },
  { value: '#1b3a4b', label: 'Teal' },
  { value: '#3d0c02', label: 'Dark Red' },
  { value: '#1a472a', label: 'Forest' },
  { value: '#2c2c2c', label: 'Charcoal' },
  { value: '#f5e6d3', label: 'Cream' },
  { value: '#ffffff', label: 'White' },
] as const;

export function WechatTool() {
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
    if (!store.settings.theme.trim()) {
      store.setError('Please enter a theme or description.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'wechat',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.theme,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="WeChat Sticker"
      description="Create custom WeChat stickers and emoji packs"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="wechat" />
      ) : (
        <div className="space-y-6">
          {/* Reference image */}
          <ImageUploader
            label="Reference Image (optional)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Style selection */}
          <PresetGrid
            label="Style"
            presets={STYLE_PRESETS}
            selected={store.settings.style}
            onSelect={(id) => store.updateSettings({ style: id })}
            columns={4}
          />

          {/* Background color picker */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Background Color</p>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => store.updateSettings({ backgroundColor: color.value })}
                  title={color.label}
                  className={`h-9 w-9 rounded-lg border-2 transition-all ${
                    store.settings.backgroundColor === color.value
                      ? 'border-brand-500 ring-2 ring-brand-500/30'
                      : 'border-[var(--color-border)] hover:border-brand-500/50'
                  }`}
                  style={{ backgroundColor: color.value }}
                />
              ))}
            </div>
          </div>

          {/* Theme input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Theme / Description</label>
            <input
              type="text"
              value={store.settings.theme}
              onChange={(e) => store.updateSettings({ theme: e.target.value })}
              placeholder="e.g. A happy cat waving hello"
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Generate */}
          <CreditGuard cost={5}>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSubmitting || store.isProcessing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Generate Sticker'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
