import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class StudioPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'studio';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'You are a virtual photography studio AI.',
      'Generate professional-quality photographs with precise control over camera, lighting, and scene settings.',
      'Apply photographic principles including depth of field, exposure, and composition.',
      'The output should look like a real photograph taken in a professional studio environment.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const lens = settings.lens as string | undefined;
    const scene = settings.scene as string | undefined;
    const sceneOption = settings.sceneOption as string | undefined;
    const light = settings.light as string | undefined;
    const angleH = settings.horizontalAngle as number | undefined;
    const angleV = settings.verticalAngle as number | undefined;
    const ratio = settings.ratio as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Lens', lens],
      ['Scene', scene],
      ['Scene option', sceneOption],
      ['Lighting', light],
      ['Horizontal angle', angleH],
      ['Vertical angle', angleV],
      ['Aspect ratio', ratio],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
