import type { AIProvider, AIResult, AIOptions } from './provider';
import { config } from '../../lib/config';

/**
 * Replicate provider — fallback engine when primary providers fail.
 */
export class ReplicateProvider implements AIProvider {
  readonly name = 'replicate';

  async generateImage(prompt: string, options: AIOptions): Promise<AIResult> {
    const apiToken = config.REPLICATE_API_TOKEN;
    if (!apiToken) {
      throw new Error('REPLICATE_API_TOKEN is not configured');
    }

    const Replicate = (await import('replicate')).default;
    const replicate = new Replicate({ auth: apiToken });

    const output = await replicate.run(
      'stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b',
      {
        input: {
          prompt,
          width: options.width ?? 1024,
          height: options.height ?? 1024,
          num_outputs: 1,
        },
      },
    );

    // Replicate returns an array of URLs
    const urls = output as string[];
    if (!urls?.length) {
      throw new Error('No output from Replicate');
    }

    // Fetch the image from URL
    const imageResponse = await fetch(urls[0]);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch Replicate output: ${imageResponse.status}`);
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

    return {
      imageBuffer,
      mimeType: 'image/png',
      metadata: { provider: this.name },
    };
  }
}
