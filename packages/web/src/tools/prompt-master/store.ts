import { createToolStore } from '../../stores/create-tool-store';

export interface PromptMasterSettings {
  readonly mode: 'text' | 'image';
  readonly inputText: string;
}

export const useStore = createToolStore<PromptMasterSettings>('prompt-master', {
  mode: 'text',
  inputText: '',
});
