import { createToolStore } from '../../stores/create-tool-store';

export interface HDRSettings {
  readonly quality: '2k' | '4k';
  readonly exposure: number;
  readonly highlightBoost: number;
  readonly gamma: number;
}

export const useStore = createToolStore<HDRSettings>('hdr', {
  quality: '4k',
  exposure: 1.5,
  highlightBoost: 1.0,
  gamma: 1.0,
});
