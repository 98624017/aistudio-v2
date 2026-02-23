import { describe, it, expect, vi } from 'vitest';

const { mockConfig } = vi.hoisted(() => ({
  mockConfig: {
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
    R2_ACCESS_KEY_ID: 'test-key',
    R2_SECRET_ACCESS_KEY: 'test-secret',
    R2_ENDPOINT: 'https://test.r2.cloudflarestorage.com',
    R2_BUCKET: 'test-bucket',
    R2_PUBLIC_URL: 'https://cdn.test.com' as string | undefined,
  },
}));

vi.mock('../../../lib/config', () => ({
  config: mockConfig,
}));

vi.mock('@aws-sdk/client-s3', () => ({
  S3Client: vi.fn().mockImplementation(() => ({
    send: vi.fn().mockResolvedValue({}),
  })),
  PutObjectCommand: vi.fn().mockImplementation((input: any) => input),
}));

import { generateStorageKey, getPublicUrl } from '../../../services/storage/r2';

describe('R2 Storage - additional tests', () => {
  it('generateStorageKey creates a unique key with date', () => {
    const key = generateStorageKey('gif', 'task-123', 'gif');

    // Key format: results/{toolType}/{date}/{taskId}.{ext}
    expect(key).toMatch(/^results\/gif\/\d{4}-\d{2}-\d{2}\/task-123\.gif$/);
  });

  it('generateStorageKey defaults to png extension', () => {
    const key = generateStorageKey('studio', 'task-456');

    expect(key).toMatch(/^results\/studio\/\d{4}-\d{2}-\d{2}\/task-456\.png$/);
  });

  it('getPublicUrl uses R2_PUBLIC_URL when available', () => {
    mockConfig.R2_PUBLIC_URL = 'https://cdn.test.com';
    const url = getPublicUrl('results/gif/2025-01-01/task-1.gif');
    expect(url).toBe('https://cdn.test.com/results/gif/2025-01-01/task-1.gif');
  });

  it('getPublicUrl falls back to endpoint-based URL', () => {
    mockConfig.R2_PUBLIC_URL = undefined;

    const url = getPublicUrl('results/test.png');
    expect(url).toContain('results/test.png');

    // Restore
    mockConfig.R2_PUBLIC_URL = 'https://cdn.test.com';
  });
});
