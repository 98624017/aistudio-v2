import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class GifPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'gif';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a 3x3 sprite sheet (9 frames) at 1024x1024 for stop-motion animation.',
      'Frames read left-to-right, top-to-bottom.',
      'Each frame must be evenly spaced within the grid.',
      'Ensure smooth motion transitions between consecutive frames.',
      'The background should be consistent across all frames to enable clean extraction.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const preset = settings.preset as string | undefined;
    const frameDuration = settings.frameDuration as number | undefined;

    const settingsBlock = this.formatSettings([
      ['Preset animation', preset],
      ['Frame duration (ms)', frameDuration],
    ]);

    return this.joinPromptParts([
      userInput ? `Create a sprite sheet animation: ${userInput}` : 'Create a sprite sheet animation.',
      settingsBlock,
    ]);
  }
}
