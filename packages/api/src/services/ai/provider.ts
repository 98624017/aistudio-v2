/** Result from an AI image generation call */
export interface AIResult {
  readonly imageBuffer?: Buffer;
  readonly images?: readonly Buffer[];
  readonly text?: string;
  readonly mimeType?: string;
  readonly metadata?: Record<string, unknown>;
}

/** Options passed to AI providers */
export interface AIOptions {
  readonly systemPrompt?: string;
  readonly userImages?: readonly string[];
  readonly width?: number;
  readonly height?: number;
  readonly [key: string]: unknown;
}

/** Abstract AI provider interface */
export interface AIProvider {
  readonly name: string;

  /** Generate an image from a prompt */
  generateImage(prompt: string, options: AIOptions): Promise<AIResult>;

  /** Analyze an image and return text description */
  analyzeImage?(imageBase64: string, prompt: string): Promise<AIResult>;
}
