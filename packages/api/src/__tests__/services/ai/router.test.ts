import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock all AI provider implementations
vi.mock('../../../services/ai/vertex', () => ({
  VertexAIProvider: vi.fn().mockImplementation(() => ({
    name: 'vertex',
    generateImage: vi.fn().mockResolvedValue({
      imageBuffer: Buffer.from('vertex-image'),
      mimeType: 'image/png',
      metadata: { provider: 'vertex' },
    }),
  })),
}));

vi.mock('../../../services/ai/gemini', () => ({
  GeminiProvider: vi.fn().mockImplementation(() => ({
    name: 'gemini',
    generateImage: vi.fn().mockResolvedValue({
      imageBuffer: Buffer.from('gemini-image'),
      mimeType: 'image/png',
      metadata: { provider: 'gemini' },
    }),
    analyzeImage: vi.fn().mockResolvedValue({
      text: 'analysis',
      metadata: { provider: 'gemini' },
    }),
  })),
}));

vi.mock('../../../services/ai/replicate', () => ({
  ReplicateProvider: vi.fn().mockImplementation(() => ({
    name: 'replicate',
    generateImage: vi.fn().mockResolvedValue({
      imageBuffer: Buffer.from('replicate-image'),
      mimeType: 'image/png',
      metadata: { provider: 'replicate' },
    }),
  })),
}));

vi.mock('../../../lib/config', () => ({
  config: {
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
    VERTEX_PROJECT_ID: 'test-project',
    VERTEX_LOCATION: 'us-central1',
    GOOGLE_AI_API_KEY: 'test-key',
    REPLICATE_API_TOKEN: 'test-token',
  },
}));

import { routeToProvider, getAnalysisProvider } from '../../../services/ai/router';

describe('AI Router', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('routes gif to gemini provider', async () => {
    const result = await routeToProvider('gif', 'create animation', {});
    expect(result).toBeDefined();
    expect(result.imageBuffer).toBeDefined();
    expect(result.metadata?.provider).toBe('gemini');
  });

  it('routes studio to vertex provider', async () => {
    const result = await routeToProvider('studio', 'studio shot', {});
    expect(result).toBeDefined();
    expect(result.metadata?.provider).toBe('vertex');
  });

  it('routes ecommerce to vertex provider', async () => {
    const result = await routeToProvider('ecommerce', 'product photo', {});
    expect(result).toBeDefined();
    expect(result.metadata?.provider).toBe('vertex');
  });

  it('falls back to replicate when primary vertex fails', async () => {
    const result = await routeToProvider('ecommerce', 'product photo', {
      forceFailPrimary: true,
    });
    expect(result).toBeDefined();
    expect(result.metadata?.provider).toBe('replicate');
  });

  it('falls back to vertex when primary gemini fails for gif', async () => {
    const result = await routeToProvider('gif', 'animation', {
      forceFailPrimary: true,
    });
    expect(result).toBeDefined();
    expect(result.metadata?.provider).toBe('vertex');
  });

  it('getAnalysisProvider returns gemini with analyzeImage', () => {
    const provider = getAnalysisProvider();
    expect(provider.name).toBe('gemini');
    expect(typeof provider.analyzeImage).toBe('function');
  });
});
