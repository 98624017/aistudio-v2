import { describe, it, expect, vi, beforeEach } from 'vitest';

// Create a mutable config object using vi.hoisted so it's available in vi.mock factories
const { mockConfig, mockGenerateContent, mockGetGenerativeModel } = vi.hoisted(() => {
  const mockGenerateContent = vi.fn();
  const mockGetGenerativeModel = vi.fn(() => ({
    generateContent: mockGenerateContent,
  }));
  return {
    mockConfig: {
      GOOGLE_AI_API_KEY: 'test-api-key' as string | undefined,
      AUTH0_DOMAIN: 'test.auth0.com',
      AUTH0_AUDIENCE: 'https://api.test',
    },
    mockGenerateContent,
    mockGetGenerativeModel,
  };
});

vi.mock('../../../lib/config', () => ({
  config: mockConfig,
}));

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn(() => ({
    getGenerativeModel: mockGetGenerativeModel,
  })),
}));

import { GeminiProvider } from '../../../services/ai/gemini';

describe('GeminiProvider', () => {
  let provider: GeminiProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    mockConfig.GOOGLE_AI_API_KEY = 'test-api-key';
    provider = new GeminiProvider();
  });

  it('has the correct name', () => {
    expect(provider.name).toBe('gemini');
  });

  describe('generateImage', () => {
    it('returns image buffer when response contains inline data', async () => {
      const fakeBase64 = Buffer.from('fake-image-data').toString('base64');

      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => '',
          candidates: [
            {
              content: {
                parts: [
                  {
                    inlineData: {
                      data: fakeBase64,
                      mimeType: 'image/png',
                    },
                  },
                ],
              },
            },
          ],
        },
      });

      const result = await provider.generateImage('create animation', {});

      expect(result.imageBuffer).toBeDefined();
      expect(result.mimeType).toBe('image/png');
      expect(result.metadata?.provider).toBe('gemini');
    });

    it('returns text result when no image in response', async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => 'Here is the description',
          candidates: [
            {
              content: {
                parts: [{ text: 'Here is the description' }],
              },
            },
          ],
        },
      });

      const result = await provider.generateImage('describe scene', {});

      expect(result.text).toBe('Here is the description');
      expect(result.imageBuffer).toBeUndefined();
      expect(result.metadata?.provider).toBe('gemini');
    });

    it('includes system prompt when provided', async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => 'result',
          candidates: [],
        },
      });

      await provider.generateImage('prompt', { systemPrompt: 'Be creative' });

      expect(mockGenerateContent).toHaveBeenCalledWith(
        expect.arrayContaining([
          { text: 'Be creative' },
          { text: 'prompt' },
        ]),
      );
    });

    it('includes user images when provided', async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => 'result',
          candidates: [],
        },
      });

      await provider.generateImage('prompt', {
        userImages: ['data:image/png;base64,abc123'],
      });

      expect(mockGenerateContent).toHaveBeenCalledWith(
        expect.arrayContaining([
          { inlineData: { mimeType: 'image/png', data: 'abc123' } },
        ]),
      );
    });

    it('throws when GOOGLE_AI_API_KEY is missing', async () => {
      mockConfig.GOOGLE_AI_API_KEY = undefined;

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'GOOGLE_AI_API_KEY is not configured',
      );
    });

    it('handles empty candidates array', async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => 'fallback text',
          candidates: [],
        },
      });

      const result = await provider.generateImage('prompt', {});

      expect(result.text).toBe('fallback text');
      expect(result.imageBuffer).toBeUndefined();
    });

    it('handles candidates with no content', async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => 'text result',
          candidates: [{ content: null }],
        },
      });

      const result = await provider.generateImage('prompt', {});

      expect(result.text).toBe('text result');
    });
  });

  describe('analyzeImage', () => {
    it('analyzes an image and returns text', async () => {
      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => 'This image shows a cat',
        },
      });

      const result = await provider.analyzeImage(
        'data:image/png;base64,abc123',
        'Describe this image',
      );

      expect(result.text).toBe('This image shows a cat');
      expect(result.metadata?.provider).toBe('gemini');
    });

    it('throws when API key is missing', async () => {
      mockConfig.GOOGLE_AI_API_KEY = undefined;

      await expect(
        provider.analyzeImage('base64data', 'describe'),
      ).rejects.toThrow('GOOGLE_AI_API_KEY is not configured');
    });
  });
});
