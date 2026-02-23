import type { ToolId } from '@aistudio/shared';
import { PromptBuilder } from '../base';

export class EcommercePromptBuilder extends PromptBuilder {
  get toolId(): ToolId {
    return 'ecommerce';
  }

  buildSystemPrompt(_settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'You are a professional e-commerce photographer.',
      'Create high-quality product images that are visually compelling and commercially effective.',
      'Ensure the product is the clear focal point with appropriate lighting and composition.',
      'The image should be suitable for use on major e-commerce platforms.',
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    const productName = settings.productName as string | undefined;
    const imageType = settings.imageType as string | undefined;
    const backgroundStyle = settings.backgroundStyle as string | undefined;
    const colorScheme = settings.colorScheme as string | undefined;
    const headline = settings.headline as string | undefined;
    const features = settings.features as string | undefined;
    const ctaText = settings.ctaText as string | undefined;

    const settingsBlock = this.formatSettings([
      ['Product name', productName],
      ['Image type', imageType],
      ['Background style', backgroundStyle],
      ['Color scheme', colorScheme],
      ['Headline', headline],
      ['Key features', features],
      ['Call to action', ctaText],
    ]);

    return this.joinPromptParts([
      userInput,
      settingsBlock,
    ]);
  }
}
