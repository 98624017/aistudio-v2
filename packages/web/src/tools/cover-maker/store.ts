import { createToolStore } from '../../stores/create-tool-store';

export interface CoverMakerSettings {
  readonly style: string;
  readonly title: string;
  readonly subtitle: string;
}

export const useStore = createToolStore<CoverMakerSettings>('cover-maker', {
  style: 'tech',
  title: '',
  subtitle: '',
});
