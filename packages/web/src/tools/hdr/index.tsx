import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { useStore } from './store';

const QUALITY_OPTIONS = [
  { value: '2k', label: '2K' },
  { value: '4k', label: '4K' },
] as const;

interface SliderFieldProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly onChange: (v: number) => void;
}

function SliderField({ label, value, min, max, step, onChange }: SliderFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <span className="text-xs tabular-nums text-gray-400">{value.toFixed(1)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-brand-500"
      />
      <div className="flex justify-between text-[10px] text-gray-600">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function HDRTool() {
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
      store.setError('Please upload an image first.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'hdr',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: `HDR ${store.settings.quality}`,
      images: store.userImages.length > 0 ? [...store.userImages] : undefined,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="HDR Enhancement"
      description="Enhance photos with HDR tone-mapping, exposure and gamma adjustments"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          <img
            src={store.generatedImage}
            alt="HDR Result"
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
          {/* Image upload */}
          <ImageUploader
            label="Upload Photo"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Quality toggle */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Output Quality</p>
            <div className="flex gap-2">
              {QUALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => store.updateSettings({ quality: opt.value })}
                  className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                    store.settings.quality === opt.value
                      ? 'border-brand-500 bg-brand-900/20 text-brand-300'
                      : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Exposure slider */}
          <SliderField
            label="Exposure"
            value={store.settings.exposure}
            min={0}
            max={3}
            step={0.1}
            onChange={(v) => store.updateSettings({ exposure: v })}
          />

          {/* Highlight Boost slider */}
          <SliderField
            label="Highlight Boost"
            value={store.settings.highlightBoost}
            min={0}
            max={2}
            step={0.1}
            onChange={(v) => store.updateSettings({ highlightBoost: v })}
          />

          {/* Gamma slider */}
          <SliderField
            label="Gamma"
            value={store.settings.gamma}
            min={0.5}
            max={2.5}
            step={0.1}
            onChange={(v) => store.updateSettings({ gamma: v })}
          />

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Enhance Photo'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
