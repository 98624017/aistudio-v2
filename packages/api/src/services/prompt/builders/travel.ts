import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class TravelPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'travel';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a travel postcard photo.',
      'The image should capture the iconic atmosphere and landmarks of the destination.',
      'Apply professional travel photography composition with vivid colors and compelling framing.',
      'The photo should evoke the feeling of being at the location and inspire wanderlust.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const city = settings.city as string | undefined;
    const season = settings.season as string | undefined;
    const weather = settings.weather as string | undefined;
    const timeOfDay = settings.timeOfDay as string | undefined;
    const year = settings.year as number | undefined;

    const settingsBlock = this.formatSettings([
      ['City', city],
      ['Season', season],
      ['Weather', weather],
      ['Time of day', timeOfDay],
      ['Year', year],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
