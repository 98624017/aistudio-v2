import { describe, it, expect } from 'vitest';
import { PromptBuilder } from '../../../services/prompt/base';
import type { ToolId } from '@aistudio/shared';

/** Concrete test implementation */
class TestBuilder extends PromptBuilder {
  get toolId(): ToolId { return 'gif'; }

  buildSystemPrompt(settings: Record<string, unknown>): string {
    return this.joinPromptParts([
      'You are a test AI.',
      settings.style ? `Style: ${settings.style}` : undefined,
    ]);
  }

  buildUserPrompt(settings: Record<string, unknown>, userInput?: string): string {
    return this.joinPromptParts([
      userInput,
      this.formatSettings(Object.entries(settings)),
    ]);
  }
}

describe('PromptBuilder base class', () => {
  const builder = new TestBuilder();

  it('returns the correct toolId', () => {
    expect(builder.toolId).toBe('gif');
  });

  it('builds system prompt with joinPromptParts filtering undefined', () => {
    const prompt = builder.buildSystemPrompt({ style: 'cartoon' });
    expect(prompt).toBe('You are a test AI.\nStyle: cartoon');
  });

  it('filters out undefined parts', () => {
    const prompt = builder.buildSystemPrompt({});
    expect(prompt).toBe('You are a test AI.');
    expect(prompt).not.toContain('Style');
  });

  it('builds user prompt with formatSettings', () => {
    const prompt = builder.buildUserPrompt(
      { color: 'red', size: '' },
      'draw something',
    );
    expect(prompt).toContain('draw something');
    expect(prompt).toContain('- color: red');
    // Empty values should be filtered out
    expect(prompt).not.toContain('size');
  });

  it('handles empty user input', () => {
    const prompt = builder.buildUserPrompt({ mood: 'happy' });
    expect(prompt).toContain('- mood: happy');
  });
});
