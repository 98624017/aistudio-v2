import type { AIProvider, AIResult, AIOptions } from './provider';
import { VertexAIProvider } from './vertex';
import { GeminiProvider } from './gemini';
import { ReplicateProvider } from './replicate';

/** Lazy-initialized provider instances */
let vertexProvider: VertexAIProvider | null = null;
let geminiProvider: GeminiProvider | null = null;
let replicateProvider: ReplicateProvider | null = null;

function getVertex(): VertexAIProvider {
  if (!vertexProvider) vertexProvider = new VertexAIProvider();
  return vertexProvider;
}

function getGemini(): GeminiProvider {
  if (!geminiProvider) geminiProvider = new GeminiProvider();
  return geminiProvider;
}

function getReplicate(): ReplicateProvider {
  if (!replicateProvider) replicateProvider = new ReplicateProvider();
  return replicateProvider;
}

/** Primary provider mapping by tool type */
const PRIMARY_PROVIDER: Record<string, () => AIProvider> = {
  gif: getGemini,
  // All other tool types default to Vertex
};

/** Fallback provider mapping by tool type */
const FALLBACK_PROVIDER: Record<string, () => AIProvider> = {
  gif: getVertex,
  // All other tool types fall back to Replicate
};

/**
 * Route a generation request to the appropriate AI provider.
 * Falls back to secondary provider if primary fails.
 */
export async function routeToProvider(
  toolType: string,
  prompt: string,
  options: AIOptions,
): Promise<AIResult> {
  const getPrimary = PRIMARY_PROVIDER[toolType] ?? getVertex;
  const getFallback = FALLBACK_PROVIDER[toolType] ?? getReplicate;

  // Support test-level forced failure
  if (options.forceFailPrimary) {
    const fallback = getFallback();
    return fallback.generateImage(prompt, options);
  }

  try {
    const primary = getPrimary();
    return await primary.generateImage(prompt, options);
  } catch {
    const fallback = getFallback();
    return fallback.generateImage(prompt, options);
  }
}

/**
 * Get the provider used for image analysis (always Gemini).
 */
export function getAnalysisProvider(): GeminiProvider {
  return getGemini();
}
