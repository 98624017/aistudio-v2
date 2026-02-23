import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { errorHandler } from '../../middleware/error-handler';

describe('errorHandler middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  it('returns 500 by default when no status on error', () => {
    const err = new Error('Something went wrong');

    errorHandler(err as any, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Something went wrong',
    });
  });

  it('uses the error status when provided', () => {
    const err = Object.assign(new Error('Not found'), { status: 404 });

    errorHandler(err as any, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Not found',
    });
  });

  it('hides error message in production for 500 errors', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const err = new Error('Database connection failed - credentials xyz');

    errorHandler(err as any, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Internal server error',
    });

    process.env.NODE_ENV = originalEnv;
  });

  it('shows error message in production for non-500 errors', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const err = Object.assign(new Error('Bad request'), { status: 400 });

    errorHandler(err as any, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: 'Bad request',
    });

    process.env.NODE_ENV = originalEnv;
  });

  it('logs error for 500+ status codes', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const err = Object.assign(new Error('Server error'), { status: 502 });

    errorHandler(err as any, mockReq as Request, mockRes as Response, mockNext);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[ERROR] Server error'),
      expect.any(String),
    );

    consoleSpy.mockRestore();
  });

  it('does not log for client-level error codes', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const err = Object.assign(new Error('Unauthorized'), { status: 401 });

    errorHandler(err as any, mockReq as Request, mockRes as Response, mockNext);

    expect(consoleSpy).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
