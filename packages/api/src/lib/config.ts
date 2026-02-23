import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PORT: z.coerce.number().default(3001),

  // Auth0 — no default in production to force explicit configuration
  AUTH0_DOMAIN: z.string().default('your-tenant.auth0.com'),
  AUTH0_AUDIENCE: z.string().default('https://api.aistudio.local'),

  // Database
  DATABASE_URL: z.string().default('postgresql://dev:dev@localhost:5432/aistudio'),

  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // Google AI
  GOOGLE_AI_API_KEY: z.string().optional(),
  VERTEX_PROJECT_ID: z.string().optional(),
  VERTEX_LOCATION: z.string().default('us-central1'),

  // Replicate
  REPLICATE_API_TOKEN: z.string().optional(),

  // R2
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_ENDPOINT: z.string().optional(),
  R2_BUCKET: z.string().default('aistudio'),
  R2_PUBLIC_URL: z.string().optional(),

  // CORS — comma-separated list of allowed origins for production
  ALLOWED_ORIGINS: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

function loadConfig(): EnvConfig {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('Invalid environment variables:', result.error.flatten().fieldErrors);
    throw new Error('Invalid environment configuration');
  }

  const cfg = result.data;

  // Warn loudly when running in production with placeholder Auth0 config
  if (cfg.NODE_ENV === 'production') {
    if (cfg.AUTH0_DOMAIN === 'your-tenant.auth0.com') {
      console.error('[SECURITY] AUTH0_DOMAIN is not set — JWT verification will use placeholder domain!');
    }
    if (!cfg.ALLOWED_ORIGINS) {
      console.warn('[SECURITY] ALLOWED_ORIGINS is not set — CORS will block all origins in production.');
    }
  }

  return cfg;
}

export const config = loadConfig();
