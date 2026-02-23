import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { ResultViewer } from '../../components/shared/ResultViewer';
import { CreditGuard } from '../../components/shared/CreditGuard';
import { useStore } from './store';

const MATERIAL_PRESETS = [
  { id: 'polished-metal', name: 'Polished Metal' },
  { id: 'brushed-metal', name: 'Brushed Metal' },
  { id: 'wood', name: 'Wood' },
  { id: 'marble', name: 'Marble' },
  { id: 'concrete', name: 'Concrete' },
  { id: 'fabric', name: 'Fabric' },
  { id: 'leather', name: 'Leather' },
  { id: 'glass', name: 'Glass' },
] as const;

const SURFACE_EFFECTS = [
  { id: 'worn', label: 'Worn' },
  { id: 'weathered', label: 'Weathered' },
  { id: 'cracked', label: 'Cracked' },
  { id: 'scratched', label: 'Scratched' },
  { id: 'polished', label: 'Polished' },
  { id: 'rusted', label: 'Rusted' },
] as const;

const QUALITY_OPTIONS = [
  { value: '2K', label: '2K' },
  { value: '4K', label: '4K' },
] as const;

export function AIPBRTool() {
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

  const toggleEffect = (effectId: string) => {
    const current = store.settings.surfaceEffects;
    const updated = current.includes(effectId)
      ? current.filter((e) => e !== effectId)
      : [...current, effectId];
    store.updateSettings({ surfaceEffects: updated });
  };

  const handleGenerate = async () => {
    if (!store.settings.targetObject.trim()) {
      store.setError('Please describe the target object.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'aipbr',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.targetObject,
      images: store.userImages,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="AI PBR Material"
      description="Generate physically-based rendering materials with AI"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <ResultViewer imageUrl={store.generatedImage} toolType="aipbr" />
      ) : (
        <div className="space-y-6">
          {/* Reference image */}
          <ImageUploader
            label="Reference Image (optional)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Target object */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Target Object</label>
            <input
              type="text"
              value={store.settings.targetObject}
              onChange={(e) => store.updateSettings({ targetObject: e.target.value })}
              placeholder="e.g. Sword, Helmet, Shield, Vase..."
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Material preset */}
          <PresetGrid
            label="Material"
            presets={MATERIAL_PRESETS}
            selected={store.settings.materialPreset}
            onSelect={(id) => store.updateSettings({ materialPreset: id })}
            columns={4}
          />

          {/* Surface effects (multi-select) */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Surface Effects</p>
            <div className="flex flex-wrap gap-2">
              {SURFACE_EFFECTS.map((effect) => {
                const isSelected = store.settings.surfaceEffects.includes(effect.id);
                return (
                  <button
                    key={effect.id}
                    type="button"
                    onClick={() => toggleEffect(effect.id)}
                    className={`rounded-lg border px-4 py-2 text-sm transition-all ${
                      isSelected
                        ? 'border-brand-500 bg-brand-900/30 text-brand-300'
                        : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-white'
                    }`}
                  >
                    {effect.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quality toggle */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Quality</p>
            <div className="flex gap-2">
              {QUALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => store.updateSettings({ quality: opt.value })}
                  className={`rounded-lg border px-6 py-2 text-sm font-medium transition-all ${
                    store.settings.quality === opt.value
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
          <CreditGuard cost={15}>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isSubmitting || store.isProcessing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Generate Material'}
            </button>
          </CreditGuard>
        </div>
      )}
    </ToolShell>
  );
}
