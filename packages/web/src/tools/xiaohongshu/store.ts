import { createToolStore } from '../../stores/create-tool-store';

export interface XiaohongshuSettings {
  readonly topic: string;
  readonly pageCount: number;
  readonly style: string;
}

export const useStore = createToolStore<XiaohongshuSettings>('xiaohongshu', {
  topic: '',
  pageCount: 3,
  style: 'modern',
});
