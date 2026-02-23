import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class CoverMakerPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'cover-maker';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a video cover image.',
      'The cover should be visually striking and immediately communicate the video content.',
      'Use bold typography and engaging imagery that performs well as a thumbnail.',
      'Ensure the design works at both large and small display sizes.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const style = settings.coverStyle as string | undefined;
    const title = settings.title as string | undefined;
    const subtitle = settings.subtitle as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Cover style', style],
      ['Title', title],
      ['Subtitle', subtitle],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
