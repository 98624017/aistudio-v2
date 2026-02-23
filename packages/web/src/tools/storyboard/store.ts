import { createToolStore } from '../../stores/create-tool-store';

export interface StoryboardSettings {
  readonly script: string;
  readonly cameraAngle: string;
  readonly sceneCount: number;
}

export const useStore = createToolStore<StoryboardSettings>('storyboard', {
  script: '',
  cameraAngle: 'wide',
  sceneCount: 4,
});
