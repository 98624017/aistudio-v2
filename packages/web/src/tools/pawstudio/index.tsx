import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { useStore } from './store';

const OUTFIT_PRESETS = [
  { id: 'tuxedo', name: 'Tuxedo' },
  { id: 'superhero', name: 'Superhero' },
  { id: 'chef', name: 'Chef' },
  { id: 'astronaut', name: 'Astronaut' },
];

const SCENE_PRESETS = [
  { id: 'studio', name: 'Studio' },
  { id: 'garden', name: 'Garden' },
  { id: 'beach', name: 'Beach' },
  { id: 'city', name: 'City' },
];

const EXPRESSION_PRESETS = [
  { id: 'happy', name: 'Happy' },
  { id: 'cool', name: 'Cool' },
  { id: 'sleepy', name: 'Sleepy' },
];

const RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '16:9', label: '16:9' },
] as const;

export function PawStudioTool() {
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
      store.setError('Please upload a photo of your pet.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'pawstudio',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: `${store.settings.outfit} ${store.settings.scene}`,
      images: [...store.userImages],
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="Paw Studio"
      description="Dress up your pet in fun outfits and place them in creative scenes"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          <img
            src={store.generatedImage}
            alt="Pet Studio Result"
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
          {/* Pet photo upload */}
          <ImageUploader
            label="Upload Pet Photo"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Outfit selection */}
          <PresetGrid
            label="Outfit"
            presets={OUTFIT_PRESETS}
            selected={store.settings.outfit}
            onSelect={(id) => store.updateSettings({ outfit: id })}
            columns={4}
          />

          {/* Scene selection */}
          <PresetGrid
            label="Scene"
            presets={SCENE_PRESETS}
            selected={store.settings.scene}
            onSelect={(id) => store.updateSettings({ scene: id })}
            columns={4}
          />

          {/* Expression selection */}
          <PresetGrid
            label="Expression"
            presets={EXPRESSION_PRESETS}
            selected={store.settings.expression}
            onSelect={(id) => store.updateSettings({ expression: id })}
            columns={3}
          />

          {/* Ratio toggle buttons */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-300">Aspect Ratio</p>
            <div className="flex gap-2">
              {RATIO_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => store.updateSettings({ ratio: opt.value })}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                    store.settings.ratio === opt.value
                      ? 'border-brand-500 bg-brand-900/20 text-brand-300'
                      : 'border-[var(--color-border)] text-gray-400 hover:border-brand-500/50 hover:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Generate Pet Portrait'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
