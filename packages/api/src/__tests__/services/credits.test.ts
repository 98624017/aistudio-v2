import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock prisma — factory must not reference external variables
vi.mock('../../lib/prisma', () => ({
  prisma: {
    $transaction: vi.fn(),
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    transaction: {
      create: vi.fn(),
      count: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

import { prisma } from '../../lib/prisma';
import { deductCredits, refundCredits, InsufficientCreditsError } from '../../services/credits';

describe('Credits service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('deductCredits', () => {
    it('deducts credits when balance is sufficient', async () => {
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
        const tx = {
          user: {
            findUnique: vi.fn().mockResolvedValue({ id: 'u1', credits: 100 }),
            update: vi.fn().mockResolvedValue({ id: 'u1', credits: 90 }),
          },
          transaction: {
            create: vi.fn().mockResolvedValue({ id: 't1' }),
          },
        };
        return fn(tx);
      });

      const result = await deductCredits('u1', 10, 'gif');
      expect(result.balance).toBe(90);
    });

    it('throws InsufficientCreditsError when balance is not enough', async () => {
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
        const tx = {
          user: {
            findUnique: vi.fn().mockResolvedValue({ id: 'u1', credits: 5 }),
          },
        };
        return fn(tx);
      });

      await expect(deductCredits('u1', 10, 'gif')).rejects.toThrow(InsufficientCreditsError);
    });

    it('throws error when user not found', async () => {
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
        const tx = {
          user: {
            findUnique: vi.fn().mockResolvedValue(null),
          },
        };
        return fn(tx);
      });

      await expect(deductCredits('unknown', 10, 'gif')).rejects.toThrow('User not found');
    });
  });

  describe('refundCredits', () => {
    it('refunds credits and creates transaction record', async () => {
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
        const tx = {
          user: {
            update: vi.fn().mockResolvedValue({ id: 'u1', credits: 110 }),
          },
          transaction: {
            create: vi.fn().mockResolvedValue({ id: 't2' }),
          },
        };
        return fn(tx);
      });

      const result = await refundCredits('u1', 10, 'task-123');
      expect(result.balance).toBe(110);
    });
  });
});
