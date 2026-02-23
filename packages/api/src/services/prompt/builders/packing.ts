import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class PackingPromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'packing';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'Generate a 3D packaging design visualization.',
      'Render the packaging with realistic materials, lighting, and perspective.',
      'Show the packaging in a clean product-shot setting that highlights the design details.',
      'The visualization should look professional and suitable for client presentations.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const productType = settings.packageType as string | undefined;
    const style = settings.style as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Product type', productType],
      ['Style', style],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
