import { createToolStore } from '../../stores/create-tool-store';

export interface PackingSettings {
  readonly productType: string;
  readonly style: string;
}

export const useStore = createToolStore<PackingSettings>('packing', {
  productType: 'box',
  style: 'minimal',
});
