import { prisma } from '../lib/prisma';

export class InsufficientCreditsError extends Error {
  constructor(
    public readonly required: number,
    public readonly available: number,
  ) {
    super(`Insufficient credits: need ${required}, have ${available}`);
    this.name = 'InsufficientCreditsError';
  }
}

interface DeductResult {
  readonly balance: number;
  readonly transactionId: string;
}

/**
 * Atomically deduct credits from a user.
 * Uses Prisma interactive transaction for consistency.
 */
export async function deductCredits(
  userId: string,
  amount: number,
  toolType: string,
  taskId?: string,
): Promise<DeductResult> {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, credits: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.credits < amount) {
      throw new InsufficientCreditsError(amount, user.credits);
    }

    const newBalance = user.credits - amount;

    const [updatedUser, transaction] = await Promise.all([
      tx.user.update({
        where: { id: userId },
        data: { credits: newBalance },
      }),
      tx.transaction.create({
        data: {
          userId,
          type: 'CONSUMPTION',
          amount: -amount,
          balance: newBalance,
          description: `Used ${amount} credits for ${toolType}`,
          toolType,
          taskId,
        },
      }),
    ]);

    return { balance: updatedUser.credits, transactionId: transaction.id };
  });
}

/**
 * Refund credits to a user (e.g., when task fails).
 */
export async function refundCredits(
  userId: string,
  amount: number,
  taskId?: string,
): Promise<DeductResult> {
  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: amount } },
    });

    const transaction = await tx.transaction.create({
      data: {
        userId,
        type: 'REFUND',
        amount,
        balance: updatedUser.credits,
        description: `Refunded ${amount} credits`,
        taskId,
      },
    });

    return { balance: updatedUser.credits, transactionId: transaction.id };
  });
}

/**
 * Add credits to user (mock purchase).
 */
export async function addCredits(
  userId: string,
  amount: number,
  description: string,
): Promise<DeductResult> {
  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: amount } },
    });

    const transaction = await tx.transaction.create({
      data: {
        userId,
        type: 'PURCHASE',
        amount,
        balance: updatedUser.credits,
        description,
      },
    });

    return { balance: updatedUser.credits, transactionId: transaction.id };
  });
}
