import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockConfig, mockRun } = vi.hoisted(() => ({
  mockConfig: {
    REPLICATE_API_TOKEN: 'test-token' as string | undefined,
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
  },
  mockRun: vi.fn(),
}));

vi.mock('../../../lib/config', () => ({
  config: mockConfig,
}));

vi.mock('replicate', () => ({
  default: vi.fn(() => ({
    run: mockRun,
  })),
}));

import { ReplicateProvider } from '../../../services/ai/replicate';

describe('ReplicateProvider', () => {
  let provider: ReplicateProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    mockConfig.REPLICATE_API_TOKEN = 'test-token';
    provider = new ReplicateProvider();
  });

  it('has the correct name', () => {
    expect(provider.name).toBe('replicate');
  });

  describe('generateImage', () => {
    it('generates an image and returns buffer', async () => {
      const imageUrl = 'https://replicate.delivery/image.png';
      mockRun.mockResolvedValue([imageUrl]);

      const fakeImageBuffer = Buffer.from('replicate-image-data');
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: () => Promise.resolve(fakeImageBuffer.buffer),
      });
      vi.stubGlobal('fetch', mockFetch);

      const result = await provider.generateImage('product photo', {
        width: 512,
        height: 512,
      });

      expect(result.imageBuffer).toBeDefined();
      expect(result.mimeType).toBe('image/png');
      expect(result.metadata?.provider).toBe('replicate');

      vi.unstubAllGlobals();
    });

    it('uses default dimensions when not provided', async () => {
      mockRun.mockResolvedValue(['https://replicate.delivery/img.png']);

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: () => Promise.resolve(Buffer.from('img').buffer),
      });
      vi.stubGlobal('fetch', mockFetch);

      await provider.generateImage('test', {});

      expect(mockRun).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          input: expect.objectContaining({
            width: 1024,
            height: 1024,
          }),
        }),
      );

      vi.unstubAllGlobals();
    });

    it('throws when no output from Replicate', async () => {
      mockRun.mockResolvedValue([]);

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'No output from Replicate',
      );
    });

    it('throws when fetch fails', async () => {
      mockRun.mockResolvedValue(['https://replicate.delivery/img.png']);

      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      });
      vi.stubGlobal('fetch', mockFetch);

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'Failed to fetch Replicate output: 404',
      );

      vi.unstubAllGlobals();
    });

    it('throws when API token is missing', async () => {
      mockConfig.REPLICATE_API_TOKEN = undefined;

      await expect(provider.generateImage('test', {})).rejects.toThrow(
        'REPLICATE_API_TOKEN is not configured',
      );
    });
  });
});
