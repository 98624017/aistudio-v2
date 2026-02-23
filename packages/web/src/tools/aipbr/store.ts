import { createToolStore } from '../../stores/create-tool-store';

export interface AIPBRSettings {
  readonly materialPreset: string;
  readonly surfaceEffects: readonly string[];
  readonly targetObject: string;
  readonly quality: string;
}

export const useStore = createToolStore<AIPBRSettings>('aipbr', {
  materialPreset: 'polished-metal',
  surfaceEffects: [],
  targetObject: '',
  quality: '2K',
});
