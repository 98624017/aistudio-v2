import { createToolStore } from '../../stores/create-tool-store';

export interface StudioSettings {
  readonly lens: string;
  readonly scene: string;
  readonly light: string;
  readonly angleH: number;
  readonly angleV: number;
  readonly ratio: string;
}

export const useStore = createToolStore<StudioSettings>('studio', {
  lens: '50mm',
  scene: '',
  light: 'natural',
  angleH: 0,
  angleV: 0,
  ratio: '1:1',
});
