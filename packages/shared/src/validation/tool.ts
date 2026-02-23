import { z } from 'zod';

/** Maximum number of user images per request */
const MAX_USER_IMAGES = 5;

/** Maximum base64 image size (~10MB) */
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

/** Generate request validation schema */
export const generateRequestSchema = z.object({
  userImages: z
    .array(
      z.string().max(MAX_IMAGE_SIZE, 'Image exceeds maximum size')
    )
    .max(MAX_USER_IMAGES, `Maximum ${MAX_USER_IMAGES} images allowed`)
    .optional(),
  settings: z.record(z.unknown()).refine(
    (val) => Object.keys(val).length > 0 || val !== undefined,
    { message: 'Settings must be provided' }
  ),
  testMode: z.boolean().optional(),
});

/** Inferred type from schema */
export type ValidatedGenerateRequest = z.infer<typeof generateRequestSchema>;

/** Pagination query parameters */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

/** Task ID parameter */
export const taskIdSchema = z.object({
  taskId: z.string().min(1, 'Task ID is required'),
});
