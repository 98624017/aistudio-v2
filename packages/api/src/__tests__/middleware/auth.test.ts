import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';

const { mockGetSigningKey } = vi.hoisted(() => ({
  mockGetSigningKey: vi.fn(),
}));

vi.mock('jsonwebtoken', () => ({
  default: {
    decode: vi.fn(),
    verify: vi.fn(),
  },
}));

vi.mock('jwks-rsa', () => ({
  default: vi.fn(() => ({
    getSigningKey: mockGetSigningKey,
  })),
}));

vi.mock('../../lib/config', () => ({
  config: {
    AUTH0_DOMAIN: 'test.auth0.com',
    AUTH0_AUDIENCE: 'https://api.test',
  },
}));

import jwt from 'jsonwebtoken';
import { authMiddleware } from '../../middleware/auth';

describe('authMiddleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    mockReq = {
      headers: {},
    };
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  it('returns 401 when no authorization header', async () => {
    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'No authorization token provided',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('returns 401 when authorization header does not start with Bearer', async () => {
    mockReq.headers = { authorization: 'Basic some-token' };

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
  });

  it('returns 401 when token cannot be decoded', async () => {
    mockReq.headers = { authorization: 'Bearer invalid-token' };
    vi.mocked(jwt.decode).mockReturnValue(null);

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Invalid token format',
    });
  });

  it('returns 401 when token decode returns string', async () => {
    mockReq.headers = { authorization: 'Bearer some-token' };
    vi.mocked(jwt.decode).mockReturnValue('raw-string' as any);

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
  });

  it('calls next and sets req.auth on successful verification', async () => {
    mockReq.headers = { authorization: 'Bearer valid-token' };

    vi.mocked(jwt.decode).mockReturnValue({
      header: { kid: 'test-kid', alg: 'RS256' as const },
      payload: { sub: 'auth0|123' },
      signature: 'sig',
    });

    mockGetSigningKey.mockImplementation(
      (_kid: string, cb: (err: Error | null, key?: any) => void) => {
        cb(null, { getPublicKey: () => 'test-public-key' });
      },
    );

    const verifiedPayload = { sub: 'auth0|123', email: 'test@test.com' };
    vi.mocked(jwt.verify).mockReturnValue(verifiedPayload as any);

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.auth).toEqual(verifiedPayload);
  });

  it('returns 401 when jwt.verify throws', async () => {
    mockReq.headers = { authorization: 'Bearer expired-token' };

    vi.mocked(jwt.decode).mockReturnValue({
      header: { kid: 'test-kid', alg: 'RS256' as const },
      payload: { sub: 'auth0|123' },
      signature: 'sig',
    });

    mockGetSigningKey.mockImplementation(
      (_kid: string, cb: (err: Error | null, key?: any) => void) => {
        cb(null, { getPublicKey: () => 'test-public-key' });
      },
    );

    vi.mocked(jwt.verify).mockImplementation(() => {
      throw new Error('jwt expired');
    });

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'jwt expired',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('returns 401 when getSigningKey errors', async () => {
    mockReq.headers = { authorization: 'Bearer some-token' };

    vi.mocked(jwt.decode).mockReturnValue({
      header: { kid: 'bad-kid', alg: 'RS256' as const },
      payload: { sub: 'auth0|123' },
      signature: 'sig',
    });

    mockGetSigningKey.mockImplementation(
      (_kid: string, cb: (err: Error | null, key?: any) => void) => {
        cb(new Error('Unable to find matching key'));
      },
    );

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Unable to find matching key',
    });
  });

  it('handles non-Error thrown during verification', async () => {
    mockReq.headers = { authorization: 'Bearer some-token' };

    vi.mocked(jwt.decode).mockReturnValue({
      header: { kid: 'test-kid', alg: 'RS256' as const },
      payload: { sub: 'auth0|123' },
      signature: 'sig',
    });

    mockGetSigningKey.mockImplementation(
      (_kid: string, cb: (err: Error | null, key?: any) => void) => {
        cb(null, { getPublicKey: () => 'test-key' });
      },
    );

    vi.mocked(jwt.verify).mockImplementation(() => {
      throw 'string error'; // non-Error object
    });

    await authMiddleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Token verification failed',
    });
  });
});
