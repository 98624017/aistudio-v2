import { createToolStore } from '../../stores/create-tool-store';

export interface GifSettings {
  readonly prompt: string;
  readonly animationDescription: string;
  readonly frameCount: number;
  readonly frameDuration: number;
  readonly gridSize: string;
}

export const useStore = createToolStore<GifSettings>('gif', {
  prompt: '',
  animationDescription: '',
  frameCount: 9,
  frameDuration: 100,
  gridSize: '3x3',
});
