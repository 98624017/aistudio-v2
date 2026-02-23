import type { AIProvider, AIResult, AIOptions } from './provider';
import { config } from '../../lib/config';

/**
 * Google Gemini provider — used for GIF sprite sheet generation.
 * Uses @google/generative-ai SDK.
 */
export class GeminiProvider implements AIProvider {
  readonly name = 'gemini';

  async generateImage(prompt: string, options: AIOptions): Promise<AIResult> {
    const apiKey = config.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_AI_API_KEY is not configured');
    }

    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

    // Add system prompt if provided
    if (options.systemPrompt) {
      parts.push({ text: options.systemPrompt });
    }

    // Add user images if provided
    if (options.userImages?.length) {
      for (const img of options.userImages) {
        const base64Data = img.replace(/^data:[^;]+;base64,/, '');
        parts.push({
          inlineData: { mimeType: 'image/png', data: base64Data },
        });
      }
    }

    // Add the prompt
    parts.push({ text: prompt });

    const result = await model.generateContent(parts);
    const response = result.response;
    const text = response.text();

    // For Gemini, we might get text or image depending on the model
    // For sprite sheet generation, we expect an image in the response
    const candidates = response.candidates ?? [];
    for (const candidate of candidates) {
      for (const part of candidate.content?.parts ?? []) {
        if ('inlineData' in part && part.inlineData) {
          return {
            imageBuffer: Buffer.from(part.inlineData.data, 'base64'),
            mimeType: part.inlineData.mimeType,
            metadata: { provider: this.name },
          };
        }
      }
    }

    // If no image, return text result
    return {
      text,
      metadata: { provider: this.name },
    };
  }

  async analyzeImage(imageBase64: string, prompt: string): Promise<AIResult> {
    const apiKey = config.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_AI_API_KEY is not configured');
    }

    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const base64Data = imageBase64.replace(/^data:[^;]+;base64,/, '');

    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType: 'image/png', data: base64Data } },
    ]);

    return {
      text: result.response.text(),
      metadata: { provider: this.name },
    };
  }
}
