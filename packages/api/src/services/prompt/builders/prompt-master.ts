import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class PromptMasterPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'prompt-master';
  }

  buildSystemPrompt(settings: Record<string, unknown>): string {
    const language = settings.language as string | undefined;
    const langInstruction = language === 'zh'
      ? 'Respond in Chinese (Simplified).'
      : 'Respond in English.';

    return this.joinPromptParts([
      'Analyze the given prompt and break it down into semantic segments.',
      'Identify key elements such as subject, style, composition, lighting, color palette, mood, and technical parameters.',
      'Provide a structured breakdown that helps the user understand and improve their prompt.',
      langInstruction,
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const mode = settings.mode as string | undefined;
    const text = settings.text as string | undefined;

    if (mode === 'reverse-image') {
      return this.joinPromptParts([
        'Analyze the provided image and reverse-engineer a detailed prompt that could recreate it.',
        'Break down the visual elements: subject, style, composition, lighting, colors, mood, and technical details.',
        userInput,
      ]);
    }

    return this.joinPromptParts([
      'Analyze the following prompt and break it down into semantic segments:',
      text ?? userInput,
    ]);
  }
}
