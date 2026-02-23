import { createToolStore } from '../../stores/create-tool-store';

export interface PawStudioSettings {
  readonly outfit: string;
  readonly scene: string;
  readonly expression: string;
  readonly ratio: string;
}

export const useStore = createToolStore<PawStudioSettings>('pawstudio', {
  outfit: 'tuxedo',
  scene: 'studio',
  expression: 'happy',
  ratio: '1:1',
});
