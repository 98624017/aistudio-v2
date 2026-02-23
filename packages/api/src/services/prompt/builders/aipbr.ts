import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class AIPBRPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'aipbr';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate PBR material textures (Color, Roughness, Metalness, Normal maps) arranged in a 2x2 grid.',
      'Top-left: Color/Albedo map — base color without lighting information.',
      'Top-right: Roughness map — grayscale indicating surface smoothness.',
      'Bottom-left: Metalness map — grayscale indicating metallic vs dielectric areas.',
      'Bottom-right: Normal map — RGB-encoded surface detail normals.',
      'All four maps must be seamlessly tileable and physically consistent with each other.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const materialPreset = settings.materialPreset as string | undefined;
    const surfaceEffects = settings.surfaceEffects as readonly string[] | undefined;
    const customEffect = settings.customEffect as string | undefined;
    const targetObject = settings.targetObject as string | undefined;
    const quality = settings.quality as string | undefined;

    const effectsList = surfaceEffects?.length
      ? surfaceEffects.join(', ')
      : undefined;

    const settingsBlock = this.formatSettings([
      ['Material preset', materialPreset],
      ['Surface effects', effectsList],
      ['Custom effect', customEffect],
      ['Target object', targetObject],
      ['Quality', quality],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
