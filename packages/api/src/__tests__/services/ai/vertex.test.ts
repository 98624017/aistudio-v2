import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockConfig, mockPredict } = vi.hoisted(() => ({
  mockConfig: {
    VERTEX_PROJECT_ID: 'test-project' as string | undefined,
    VERTEX_LOCATION: 'us-central1',
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
  },
  mockPredict: vi.fn(),
}));

vi.mock('../../../lib/config', () => ({
  config: mockConfig,
}));

vi.mock('@google-cloud/aiplatform', () => ({
  PredictionServiceClient: vi.fn(() => ({
    predict: mockPredict,
  })),
}));

import { VertexAIProvider } from '../../../services/ai/vertex';

describe('VertexAIProvider', () => {
  let provider: VertexAIProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    mockConfig.VERTEX_PROJECT_ID = 'test-project';
    provider = new VertexAIProvider();
  });

  it('has the correct name', () => {
    expect(provider.name).toBe('vertex');
  });

  describe('generateImage', () => {
    it('generates an image and returns buffer', async () => {
      const fakeBase64 = Buffer.from('vertex-image').toString('base64');

      mockPredict.mockResolvedValue([
        {
          predictions: [
            {
              structValue: {
                fields: {
                  bytesBase64Encoded: { stringValue: fakeBase64 },
                },
              },
            },
          ],
        },
      ]);

      const result = await provider.generateImage('product photo', {
        width: 512,
        height: 512,
      });

      expect(result.imageBuffer).toBeDefined();
      expect(result.mimeType).toBe('image/png');
      expect(result.metadata?.provider).toBe('vertex');
    });

    it('throws when no predictions returned', async () => {
      mockPredict.mockResolvedValue([{ predictions: [] }]);

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'No predictions returned from Vertex AI',
      );
    });

    it('throws when prediction has no base64 data', async () => {
      mockPredict.mockResolvedValue([
        {
          predictions: [
            {
              structValue: {
                fields: {},
              },
            },
          ],
        },
      ]);

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'No image data in Vertex AI response',
      );
    });

    it('throws when VERTEX_PROJECT_ID is missing', async () => {
      mockConfig.VERTEX_PROJECT_ID = undefined;

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'VERTEX_PROJECT_ID is not configured',
      );
    });
  });
});
