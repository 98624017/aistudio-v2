import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class PortraitPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'portrait';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a stylized portrait photo.',
      'Apply professional portrait photography techniques including flattering lighting and composition.',
      'Maintain natural skin tones and facial features while applying the selected artistic style.',
      'The portrait should convey personality and emotion.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const style = settings.photographyStyle as string | undefined;
    const category = settings.category as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Photography style', style],
      ['Category', category],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
