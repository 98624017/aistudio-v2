import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { config } from '../../lib/config';

/** Lazy-initialized S3 client (R2-compatible) */
let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    if (!config.R2_ACCESS_KEY_ID || !config.R2_SECRET_ACCESS_KEY || !config.R2_ENDPOINT) {
      throw new Error('R2 storage is not configured. Set R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_ENDPOINT.');
    }

    s3Client = new S3Client({
      region: 'auto',
      endpoint: config.R2_ENDPOINT,
      credentials: {
        accessKeyId: config.R2_ACCESS_KEY_ID,
        secretAccessKey: config.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
}

/**
 * Upload an image buffer to R2 storage.
 * @returns The storage key used.
 */
export async function uploadImage(
  buffer: Buffer,
  key: string,
  contentType: string = 'image/png',
): Promise<string> {
  const client = getS3Client();

  await client.send(
    new PutObjectCommand({
      Bucket: config.R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  );

  return key;
}

/**
 * Get the public URL for a stored object.
 */
export function getPublicUrl(key: string): string {
  if (config.R2_PUBLIC_URL) {
    return `${config.R2_PUBLIC_URL}/${key}`;
  }
  // Fallback: construct from endpoint
  return `${config.R2_ENDPOINT}/${config.R2_BUCKET}/${key}`;
}

/**
 * Generate a unique storage key for a task result.
 */
export function generateStorageKey(
  toolType: string,
  taskId: string,
  extension: string = 'png',
): string {
  const date = new Date().toISOString().slice(0, 10);
  return `results/${toolType}/${date}/${taskId}.${extension}`;
}
