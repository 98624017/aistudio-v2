import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class WechatPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'wechat';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a 6x4 grid of 24 sticker designs.',
      'Each sticker should be expressive, clear, and suitable for messaging use.',
      'All 24 stickers must share a consistent art style and character design.',
      'Each cell in the grid should contain one distinct emotion or action.',
      'The stickers should work well at small display sizes.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const style = settings.style as string | undefined;
    const backgroundColor = settings.backgroundColor as string | undefined;
    const theme = settings.theme as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Style', style],
      ['Background color', backgroundColor],
      ['Theme', theme],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
