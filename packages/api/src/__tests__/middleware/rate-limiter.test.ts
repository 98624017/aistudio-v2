import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { Request, Response, NextFunction } from "express";

// We need to control the rate limiter's internal state
// Since it uses a module-level Map, we import it fresh
import { rateLimiter } from "../../middleware/rate-limiter";

/** Helper to create a mock request with writable `ip` */
function createMockReq(ip: string | undefined = "192.168.1.1"): any {
  return {
    ip,
    socket: { remoteAddress: ip ?? "127.0.0.1" },
  };
}

describe("rateLimiter middleware", () => {
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    vi.useFakeTimers();
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows first request through", () => {
    const req = createMockReq("10.0.0.1");

    rateLimiter(req as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it("allows multiple requests within limit", () => {
    const req = createMockReq("10.0.0.2");

    for (let i = 0; i < 50; i++) {
      const next = vi.fn();
      rateLimiter(req as Request, mockRes as Response, next);
      expect(next).toHaveBeenCalled();
    }
  });

  it("blocks requests after exceeding 100 requests per minute", () => {
    const req = createMockReq("10.0.0.3");

    // Make 100 requests (should all pass)
    for (let i = 0; i < 100; i++) {
      const next = vi.fn();
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
      };
      rateLimiter(req as Request, res as any, next);
    }

    // 101st request should be blocked
    const blockedNext = vi.fn();
    const blockedRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };

    rateLimiter(req as Request, blockedRes as any, blockedNext);

    expect(blockedNext).not.toHaveBeenCalled();
    expect(blockedRes.status).toHaveBeenCalledWith(429);
    expect(blockedRes.json).toHaveBeenCalledWith({
      success: false,
      error: "Too many requests, please try again later",
    });
  });

  it("resets counter after window expires", () => {
    const req = createMockReq("10.0.0.4");

    // Make 100 requests
    for (let i = 0; i < 100; i++) {
      const next = vi.fn();
      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
      };
      rateLimiter(req as Request, res as any, next);
    }

    // Advance past the 1-minute window
    vi.advanceTimersByTime(61_000);

    // Should allow requests again
    const next = vi.fn();
    rateLimiter(req as Request, mockRes as Response, next);

    expect(next).toHaveBeenCalled();
  });

  it("uses socket.remoteAddress when ip is undefined", () => {
    const req = createMockReq(undefined);

    rateLimiter(req as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });
});
