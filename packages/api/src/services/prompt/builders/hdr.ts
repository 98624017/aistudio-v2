import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class HDRPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'hdr';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate an HDR environment map.',
      'The image should be a full 360-degree equirectangular panorama suitable for use as an HDRI in 3D rendering.',
      'Ensure realistic lighting distribution with proper dynamic range.',
      'Light sources should be clearly defined to produce convincing reflections and illumination when used in a 3D scene.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const quality = settings.quality as string | undefined;
    const exposure = settings.exposure as number | undefined;
    const highlightBoost = settings.highlightBoost as number | undefined;
    const gamma = settings.gamma as number | undefined;

    const settingsBlock = this.formatSettings([
      ['Quality', quality],
      ['Exposure', exposure],
      ['Highlight boost', highlightBoost],
      ['Gamma', gamma],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
