import { createToolStore } from '../../stores/create-tool-store';

export interface MockupSettings {
  readonly template: string;
  readonly ratio: string;
}

export const useStore = createToolStore<MockupSettings>('mockup', {
  template: 'phone',
  ratio: '1:1',
});
