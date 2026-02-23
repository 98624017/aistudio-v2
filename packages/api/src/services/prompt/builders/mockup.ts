import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class MockupPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'mockup';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a realistic product mockup.',
      'Place the provided design onto the specified product template with accurate perspective and lighting.',
      'Ensure the mockup looks natural with proper shadows, reflections, and environmental context.',
      'The final image should be suitable for professional presentations and marketing materials.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const template = settings.template as string | undefined;
    const ratio = settings.ratio as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Template', template],
      ['Aspect ratio', ratio],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
