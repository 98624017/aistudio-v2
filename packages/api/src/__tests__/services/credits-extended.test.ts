import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock prisma
vi.mock('../../lib/prisma', () => ({
  prisma: {
    $transaction: vi.fn(),
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    transaction: {
      create: vi.fn(),
    },
  },
}));

import { prisma } from '../../lib/prisma';
import { addCredits, InsufficientCreditsError } from '../../services/credits';

describe('Credits service - addCredits', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('adds credits and creates PURCHASE transaction', async () => {
    vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) => {
      const tx = {
        user: {
          update: vi.fn().mockResolvedValue({ id: 'u1', credits: 200 }),
        },
        transaction: {
          create: vi.fn().mockResolvedValue({ id: 't3' }),
        },
      };
      return fn(tx);
    });

    const result = await addCredits('u1', 100, 'Mock purchase: 100 credits');

    expect(result.balance).toBe(200);
    expect(result.transactionId).toBe('t3');
  });

  it('InsufficientCreditsError has correct properties', () => {
    const err = new InsufficientCreditsError(10, 5);

    expect(err.name).toBe('InsufficientCreditsError');
    expect(err.required).toBe(10);
    expect(err.available).toBe(5);
    expect(err.message).toBe('Insufficient credits: need 10, have 5');
  });
});
