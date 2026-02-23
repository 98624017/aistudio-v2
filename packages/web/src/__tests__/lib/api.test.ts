import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiError, fetchWithAuth } from '../../lib/api';

describe('ApiError', () => {
  it('creates an error with status and message', () => {
    const err = new ApiError(404, 'Not found');
    expect(err.name).toBe('ApiError');
    expect(err.status).toBe(404);
    expect(err.message).toBe('Not found');
    expect(err.body).toBeUndefined();
  });

  it('stores response body', () => {
    const body = { error: 'Detailed error' };
    const err = new ApiError(400, 'Bad request', body);
    expect(err.body).toEqual(body);
  });
});

describe('fetchWithAuth', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('makes a GET request with auth header', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true, data: { credits: 100 } }),
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse));

    const result = await fetchWithAuth<{ success: true; data: { credits: number } }>(
      '/credits/balance',
      {},
      'test-token',
    );

    expect(result.data.credits).toBe(100);
    expect(fetch).toHaveBeenCalledWith(
      '/api/credits/balance',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      }),
    );

    vi.unstubAllGlobals();
  });

  it('makes a request without auth when no token provided', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true, data: [] }),
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse));

    await fetchWithAuth('/share/community');

    expect(fetch).toHaveBeenCalledWith(
      '/api/share/community',
      expect.objectContaining({
        headers: expect.not.objectContaining({
          Authorization: expect.any(String),
        }),
      }),
    );

    vi.unstubAllGlobals();
  });

  it('throws ApiError when response is not ok', async () => {
    const mockResponse = {
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: vi.fn().mockResolvedValue({ error: 'Token expired' }),
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse));

    await expect(fetchWithAuth('/credits/balance', {}, 'bad-token')).rejects.toThrow(ApiError);
    await expect(fetchWithAuth('/credits/balance', {}, 'bad-token')).rejects.toMatchObject({
      status: 401,
      message: 'Token expired',
    });

    vi.unstubAllGlobals();
  });

  it('uses statusText when body cannot be parsed', async () => {
    const mockResponse = {
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      json: vi.fn().mockRejectedValue(new Error('parse error')),
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse));

    await expect(fetchWithAuth('/test')).rejects.toMatchObject({
      status: 500,
      message: 'Internal Server Error',
    });

    vi.unstubAllGlobals();
  });

  it('sets Content-Type header', async () => {
    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValue({}),
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse));

    await fetchWithAuth('/test');

    expect(fetch).toHaveBeenCalledWith(
      '/api/test',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      }),
    );

    vi.unstubAllGlobals();
  });
});
