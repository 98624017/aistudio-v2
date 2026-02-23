import { ToolShell } from '../ToolShell';
import { useToolGenerate } from '../../hooks/useToolGenerate';
import { useTaskPoller } from '../../hooks/useTaskPoller';
import { ImageUploader } from '../../components/shared/ImageUploader';
import { PresetGrid } from '../../components/shared/PresetGrid';
import { useStore } from './store';

const POPULAR_CITIES = [
  'Tokyo', 'Paris', 'New York', 'London', 'Rome',
  'Barcelona', 'Sydney', 'Dubai', 'Bangkok', 'Istanbul',
  'Prague', 'Kyoto', 'Rio de Janeiro', 'Cape Town', 'Santorini',
];

const SEASON_PRESETS = [
  { id: 'spring', name: 'Spring' },
  { id: 'summer', name: 'Summer' },
  { id: 'autumn', name: 'Autumn' },
  { id: 'winter', name: 'Winter' },
];

const WEATHER_PRESETS = [
  { id: 'sunny', name: 'Sunny' },
  { id: 'cloudy', name: 'Cloudy' },
  { id: 'rainy', name: 'Rainy' },
  { id: 'snowy', name: 'Snowy' },
  { id: 'foggy', name: 'Foggy' },
  { id: 'stormy', name: 'Stormy' },
];

const TIME_OF_DAY_PRESETS = [
  { id: 'dawn', name: 'Dawn' },
  { id: 'morning', name: 'Morning' },
  { id: 'noon', name: 'Noon' },
  { id: 'afternoon', name: 'Afternoon' },
  { id: 'sunset', name: 'Sunset' },
  { id: 'night', name: 'Night' },
];

export function TravelTool() {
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
    if (!store.settings.city.trim()) {
      store.setError('Please enter a destination city.');
      return;
    }
    store.setProcessing(true);
    store.setStage('generating');
    const taskId = await generate({
      toolId: 'travel',
      settings: store.settings as unknown as Record<string, unknown>,
      userInput: store.settings.city,
      images: store.userImages.length > 0 ? [...store.userImages] : undefined,
    });
    if (taskId) store.setTaskId(taskId);
  };

  return (
    <ToolShell
      stage={store.stage}
      title="AI Travel Photo"
      description="Generate stunning travel photos with you in any destination, season and weather"
      isProcessing={store.isProcessing}
      error={store.error}
      onDismissError={() => store.setError(null)}
    >
      {store.stage === 'result' && store.generatedImage ? (
        <div className="space-y-4">
          <img
            src={store.generatedImage}
            alt="Travel Result"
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
          {/* City search input with datalist */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Destination City
            </label>
            <input
              type="text"
              list="travel-city-suggestions"
              value={store.settings.city}
              onChange={(e) => store.updateSettings({ city: e.target.value })}
              placeholder="Search for a city..."
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none"
            />
            <datalist id="travel-city-suggestions">
              {POPULAR_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>

          {/* Season */}
          <PresetGrid
            label="Season"
            presets={SEASON_PRESETS}
            selected={store.settings.season}
            onSelect={(id) => store.updateSettings({ season: id })}
            columns={4}
          />

          {/* Weather */}
          <PresetGrid
            label="Weather"
            presets={WEATHER_PRESETS}
            selected={store.settings.weather}
            onSelect={(id) => store.updateSettings({ weather: id })}
            columns={3}
          />

          {/* Time of Day */}
          <PresetGrid
            label="Time of Day"
            presets={TIME_OF_DAY_PRESETS}
            selected={store.settings.timeOfDay}
            onSelect={(id) => store.updateSettings({ timeOfDay: id })}
            columns={3}
          />

          {/* Person photo upload */}
          <ImageUploader
            label="Your Photo (for face placement)"
            onChange={(imgs) => store.setUserImages(imgs)}
            maxImages={1}
          />

          {/* Generate button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isSubmitting || store.isProcessing}
            className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Generate Travel Photo'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
