import type { AIProvider, AIResult, AIOptions } from './provider';
import { config } from '../../lib/config';

/**
 * Google Vertex AI provider — primary engine for most tools.
 * Uses @google-cloud/aiplatform for image generation.
 */
export class VertexAIProvider implements AIProvider {
  readonly name = 'vertex';

  async generateImage(prompt: string, options: AIOptions): Promise<AIResult> {
    const projectId = config.VERTEX_PROJECT_ID;
    const location = config.VERTEX_LOCATION;

    if (!projectId) {
      throw new Error('VERTEX_PROJECT_ID is not configured');
    }

    // Dynamic import to avoid loading when not needed
    const { PredictionServiceClient } = await import('@google-cloud/aiplatform');
    const client = new PredictionServiceClient({
      apiEndpoint: `${location}-aiplatform.googleapis.com`,
    });

    const endpoint = `projects/${projectId}/locations/${location}/publishers/google/models/imagen-3.0-generate-001`;

    const instance = {
      prompt,
      ...(options.width && { width: options.width }),
      ...(options.height && { height: options.height }),
    };

    const [response] = await client.predict({
      endpoint,
      instances: [{ structValue: { fields: Object.fromEntries(
        Object.entries(instance).map(([k, v]) => [k, { stringValue: String(v) }])
      ) } }],
      parameters: { structValue: { fields: {
        sampleCount: { numberValue: 1 },
      } } },
    });

    const predictions = response.predictions ?? [];
    if (predictions.length === 0) {
      throw new Error('No predictions returned from Vertex AI');
    }

    const b64 = predictions[0]?.structValue?.fields?.bytesBase64Encoded?.stringValue;
    if (!b64) {
      throw new Error('No image data in Vertex AI response');
    }

    return {
      imageBuffer: Buffer.from(b64, 'base64'),
      mimeType: 'image/png',
      metadata: { provider: this.name },
    };
  }
}
