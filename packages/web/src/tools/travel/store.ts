import { createToolStore } from '../../stores/create-tool-store';

export interface TravelSettings {
  readonly city: string;
  readonly season: string;
  readonly weather: string;
  readonly timeOfDay: string;
  readonly year: string;
}

export const useStore = createToolStore<TravelSettings>('travel', {
  city: '',
  season: 'spring',
  weather: 'sunny',
  timeOfDay: 'morning',
  year: new Date().getFullYear().toString(),
});
