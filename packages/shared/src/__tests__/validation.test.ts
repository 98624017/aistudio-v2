import { describe, it, expect } from 'vitest';
import { generateRequestSchema, paginationSchema, taskIdSchema } from '../validation/tool';

describe('generateRequestSchema', () => {
  it('validates valid request with settings only', () => {
    const result = generateRequestSchema.safeParse({
      settings: { imageType: 'hero' },
    });
    expect(result.success).toBe(true);
  });

  it('validates valid request with images and settings', () => {
    const result = generateRequestSchema.safeParse({
      userImages: ['base64data1', 'base64data2'],
      settings: { style: 'anime' },
    });
    expect(result.success).toBe(true);
  });

  it('validates valid request with testMode', () => {
    const result = generateRequestSchema.safeParse({
      settings: { quality: '4K' },
      testMode: true,
    });
    expect(result.success).toBe(true);
  });

  it('rejects too many images', () => {
    const result = generateRequestSchema.safeParse({
      userImages: Array(6).fill('base64data'),
      settings: { imageType: 'hero' },
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Maximum 5');
    }
  });

  it('accepts request without userImages', () => {
    const result = generateRequestSchema.safeParse({
      settings: { prompt: 'test' },
    });
    expect(result.success).toBe(true);
  });

  it('accepts empty settings object', () => {
    const result = generateRequestSchema.safeParse({
      settings: {},
    });
    expect(result.success).toBe(true);
  });

  it('rejects non-object settings', () => {
    const result = generateRequestSchema.safeParse({
      settings: 'invalid',
    });
    expect(result.success).toBe(false);
  });
});

describe('paginationSchema', () => {
  it('uses defaults when no values provided', () => {
    const result = paginationSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
    }
  });

  it('coerces string values to numbers', () => {
    const result = paginationSchema.safeParse({ page: '3', limit: '50' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(3);
      expect(result.data.limit).toBe(50);
    }
  });

  it('rejects limit over 100', () => {
    const result = paginationSchema.safeParse({ page: 1, limit: 200 });
    expect(result.success).toBe(false);
  });

  it('rejects negative page', () => {
    const result = paginationSchema.safeParse({ page: -1 });
    expect(result.success).toBe(false);
  });
});

describe('taskIdSchema', () => {
  it('validates valid task ID', () => {
    const result = taskIdSchema.safeParse({ taskId: 'clxyz12345' });
    expect(result.success).toBe(true);
  });

  it('rejects empty task ID', () => {
    const result = taskIdSchema.safeParse({ taskId: '' });
    expect(result.success).toBe(false);
  });
});
