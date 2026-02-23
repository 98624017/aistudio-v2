import { createToolStore } from '../../stores/create-tool-store';

export interface EcommerceSettings {
  readonly productName: string;
  readonly headline: string;
  readonly features: string;
  readonly imageType: string;
  readonly backgroundStyle: string;
  readonly colorScheme: string;
}

export const useStore = createToolStore<EcommerceSettings>('ecommerce', {
  productName: '',
  headline: '',
  features: '',
  imageType: 'hero',
  backgroundStyle: 'gradient',
  colorScheme: 'auto',
});
