import { useCallback, useState } from 'react';
import { useAuth } from './useAuth';
import { fetchWithAuth } from '../lib/api';

interface GenerateOptions {
  readonly toolId: string;
  readonly userInput?: string;
  readonly settings?: Record<string, unknown>;
  readonly images?: readonly string[];
}

interface GenerateResult {
  readonly taskId: string;
}

/**
 * Hook that encapsulates the full tool generation flow:
 * validate → call POST /api/aitools/:tool/generate → return taskId.
 */
export function useToolGenerate() {
  const { getAccessToken } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(
    async (options: GenerateOptions): Promise<string | null> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const token = await getAccessToken();
        const res = await fetchWithAuth<{ success: boolean; data: GenerateResult }>(
          `/aitools/${options.toolId}/generate`,
          {
            method: 'POST',
            body: JSON.stringify({
              userInput: options.userInput,
              settings: options.settings,
              images: options.images,
            }),
          },
          token,
        );

        return res.data.taskId;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Generation failed';
        setError(message);
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [getAccessToken],
  );

  return { generate, isSubmitting, error } as const;
}
