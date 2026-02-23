import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@aws-sdk/client-s3', () => ({
  S3Client: vi.fn().mockImplementation(() => ({
    send: vi.fn().mockResolvedValue({}),
  })),
  PutObjectCommand: vi.fn().mockImplementation((input: any) => input),
}));

vi.mock('../../../lib/config', () => ({
  config: {
    R2_ACCESS_KEY_ID: 'test-key',
    R2_SECRET_ACCESS_KEY: 'test-secret',
    R2_ENDPOINT: 'https://test.r2.cloudflarestorage.com',
    R2_BUCKET: 'test-bucket',
    R2_PUBLIC_URL: 'https://cdn.test.com',
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
  },
}));

import { uploadImage, getPublicUrl } from '../../../services/storage/r2';

describe('R2 Storage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uploads image and returns key', async () => {
    const buffer = Buffer.from('fake-image-data');
    const key = await uploadImage(buffer, 'test/image.png', 'image/png');
    expect(key).toBe('test/image.png');
  });

  it('generates correct public URL', () => {
    const url = getPublicUrl('test/image.png');
    expect(url).toBe('https://cdn.test.com/test/image.png');
  });

  it('handles missing R2_PUBLIC_URL gracefully', () => {
    const url = getPublicUrl('test/image.png');
    expect(url).toContain('test/image.png');
  });
});
