import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class PawStudioPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'pawstudio';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a cute pet portrait in costume.',
      'The pet should be the central focus, dressed in the specified outfit within the chosen scene.',
      'Maintain the pet\'s natural features and likeness while adding the costume elements.',
      'The overall image should be charming, high-quality, and suitable for sharing on social media.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const outfit = settings.outfit as string | undefined;
    const scene = settings.scene as string | undefined;
    const expression = settings.expression as string | undefined;
    const ratio = settings.ratio as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Outfit', outfit],
      ['Scene', scene],
      ['Expression', expression],
      ['Aspect ratio', ratio],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
