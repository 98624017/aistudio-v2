import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class XiaohongshuPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'xiaohongshu';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate an eye-catching Xiaohongshu cover image.',
      'The design should follow popular Xiaohongshu aesthetic trends.',
      'Use visually appealing typography and layout composition.',
      'Ensure the image works well in portrait orientation for mobile viewing.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const topic = settings.topic as string | undefined;
    const style = settings.style as string | undefined;
    const colorScheme = settings.colorScheme as string | undefined;
    const pageCount = settings.pageCount as number | undefined;

    const settingsBlock = this.formatSettings([
      ['Topic', topic],
      ['Style', style],
      ['Color scheme', colorScheme],
      ['Number of pages', pageCount],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
