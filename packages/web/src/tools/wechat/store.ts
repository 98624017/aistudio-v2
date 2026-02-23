import { createToolStore } from '../../stores/create-tool-store';

export interface WechatSettings {
  readonly style: string;
  readonly backgroundColor: string;
  readonly theme: string;
}

export const useStore = createToolStore<WechatSettings>('wechat', {
  style: 'cute',
  backgroundColor: '#1a1a2e',
  theme: '',
});
