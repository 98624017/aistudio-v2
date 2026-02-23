import type { ToolId } from '@aistudio/shared';

/**
 * Abstract base class for building AI prompts per tool type.
 * Each tool implements its own prompt construction logic.
 */
export abstract class PromptBuilder {
  abstract get toolId(): ToolId;

  /** Build the system prompt that instructs the AI how to behave */
  abstract buildSystemPrompt(settings: Record<string, unknown>): string;

  /** Build the user prompt that describes what to generate */
  abstract buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string;

  /** Join non-empty prompt parts with newlines */
  protected joinPromptParts(parts: ReadonlyArray<string | undefined | null>): string {
    return parts.filter(Boolean).join('\n');
  }

  /** Format key-value settings into prompt text */
  protected formatSettings(
    entries: ReadonlyArray<readonly [string, unknown]>,
  ): string {
    return entries
      .filter(([, v]) => v != null && v !== '')
      .map(([k, v]) => `- ${k}: ${String(v)}`)
      .join('\n');
  }
}
