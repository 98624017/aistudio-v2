import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { useStore } from './store';

const CAMERA_ANGLE_PRESETS = [
  { id: 'wide', name: 'Wide' },
  { id: 'medium', name: 'Medium' },
  { id: 'close-up', name: 'Close-up' },
  { id: 'overhead', name: 'Overhead' },
  { id: 'low-angle', name: 'Low Angle' },
  { id: 'pov', name: 'POV' },
];

export function StoryboardTool() {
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
    if (!store.settings.script.trim()) {
      store.setError('Please enter a script or scene description.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'storyboard',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.script,
    });
    if (taskId) store.setTaskId(taskId);
  };

  const handleSceneCountChange = (value: string) => {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) {
      store.updateSettings({ sceneCount: num });
    }
  };

  return (
    <ToolShell
      stage={store.stage}
      title="Storyboard Generator"
      description="Turn scripts into visual storyboards with customizable camera angles"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          <img
            src={store.generatedImage}
            alt="Storyboard Result"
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
          {/* Script textarea */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Script</label>
            <textarea
              value={store.settings.script}
              onChange={(e) => store.updateSettings({ script: e.target.value })}
              placeholder="Enter your script or scene description..."
              rows={6}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
          </div>

          {/* Scene count */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Number of Scenes
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={12}
                value={store.settings.sceneCount}
                onChange={(e) => handleSceneCountChange(e.target.value)}
                className="w-24 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-2 text-sm text-gray-200 focus:border-brand-500 focus:outline-none"
              />
              <span className="text-xs text-gray-500">1 - 12 scenes</span>
            </div>
          </div>

          {/* Camera angle selection */}
          <PresetGrid
            label="Camera Angle"
            presets={CAMERA_ANGLE_PRESETS}
            selected={store.settings.cameraAngle}
            onSelect={(id) => store.updateSettings({ cameraAngle: id })}
            columns={3}
          />

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Generate Storyboard'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
