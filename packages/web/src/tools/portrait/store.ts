import { createToolStore } from '../../stores/create-tool-store';

export interface PortraitSettings {
  readonly style: string;
  readonly category: string;
}

export const useStore = createToolStore<PortraitSettings>('portrait', {
  style: 'cinematic',
  category: 'headshot',
});
