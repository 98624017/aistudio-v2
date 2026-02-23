import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class StoryboardPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'storyboard';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a storyboard frame.',
      'The frame should clearly convey the scene composition, character positions, and camera perspective.',
      'Use a cinematic visual style appropriate for pre-production planning.',
      'Include clear visual storytelling that communicates the intended action and mood.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const videoType = settings.videoType as string | undefined;
    const customVideoType = settings.customVideoType as string | undefined;
    const shotStyle = settings.shotStyle as string | undefined;
    const scenes = settings.scenes as readonly string[] | undefined;

    const scenesList = scenes?.length
      ? scenes.map((s, i) => `Scene ${i + 1}: ${s}`).join('\n')
      : undefined;

    const settingsBlock = this.formatSettings([
      ['Video type', customVideoType ?? videoType],
      ['Shot style', shotStyle],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
      scenesList,
    ]);
  }
}
