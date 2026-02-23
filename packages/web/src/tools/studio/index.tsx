import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { ParameterSlider } from '../../components/shared/ParameterSelector';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const LENS_PRESETS = [
  { id: '50mm', name: '50mm' },
  { id: '85mm', name: '85mm' },
  { id: '35mm', name: '35mm' },
  { id: '24mm', name: '24mm' },
  { id: '135mm', name: '135mm' },
  { id: 'macro', name: 'Macro' },
  { id: 'fisheye', name: 'Fisheye' },
  { id: 'tilt-shift', name: 'Tilt-Shift' },
  { id: 'telephoto', name: 'Telephoto' },
] as const;

const LIGHT_OPTIONS = [
  { value: 'natural', label: 'Natural' },
  { value: 'golden-hour', label: 'Golden Hour' },
  { value: 'studio', label: 'Studio' },
  { value: 'neon', label: 'Neon' },
  { value: 'dramatic', label: 'Dramatic' },
  { value: 'soft', label: 'Soft Box' },
  { value: 'rim', label: 'Rim Light' },
  { value: 'backlit', label: 'Backlit' },
  { value: 'overhead', label: 'Overhead' },
  { value: 'ambient', label: 'Ambient' },
] as const;

const RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
] as const;

export function StudioTool() {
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
    if (!store.settings.scene.trim()) {
      store.setError('Please describe the scene.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'studio',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.scene,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="AI Studio"
      description="Professional photography studio with AI-powered camera controls"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="studio" />
      ) : (
        <div className="space-y-6">
          {/* Reference image */}
          <ImageUploader
            label="Reference Image (optional)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Scene description */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Scene Description</label>
            <textarea
              value={store.settings.scene}
              onChange={(e) => store.updateSettings({ scene: e.target.value })}
              placeholder="Describe the scene you want to photograph..."
              rows={3}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Lens selection */}
          <PresetGrid
            label="Lens"
            presets={LENS_PRESETS}
            selected={store.settings.lens}
            onSelect={(id) => store.updateSettings({ lens: id })}
            columns={3}
          />

          {/* Lighting */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Lighting</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {LIGHT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => store.updateSettings({ light: opt.value })}
                  className={`rounded-lg border px-3 py-2 text-center text-sm transition-all ${
                    store.settings.light === opt.value
                      ? 'border-brand-500 bg-brand-900/30 text-brand-300'
                      : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Angle sliders */}
          <div className="grid grid-cols-2 gap-4">
            <ParameterSlider
              label="Horizontal Angle"
              value={store.settings.angleH}
              onChange={(v) => store.updateSettings({ angleH: v })}
              min={-180}
              max={180}
              step={5}
              unit="deg"
            />
            <ParameterSlider
              label="Vertical Angle"
              value={store.settings.angleV}
              onChange={(v) => store.updateSettings({ angleV: v })}
              min={-90}
              max={90}
              step={5}
              unit="deg"
            />
          </div>

          {/* Ratio */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Aspect Ratio</p>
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
              {isSubmitting ? 'Submitting...' : 'Generate Photo'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
