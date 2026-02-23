import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getBuilder, hasBuilder } from '../../../services/prompt/builders/index';

describe('Prompt builder registry', () => {
  it('has all 15 builders registered', () => {
    const toolIds = [
      'gif', 'ecommerce', 'wechat', 'xiaohongshu', 'studio',
      'mockup', 'portrait', 'aipbr', 'hdr', 'travel',
      'cover-maker', 'pawstudio', 'packing', 'storyboard', 'prompt-master',
    ];

    for (const id of toolIds) {
      expect(hasBuilder(id)).toBe(true);
    }
  });

  it('getBuilder returns a builder for known tools', () => {
    const builder = getBuilder('gif');
    expect(builder).toBeDefined();
    expect(builder.toolId).toBe('gif');
  });

  it('getBuilder throws for unknown tool', () => {
    expect(() => getBuilder('nonexistent' as any)).toThrow(
      'No prompt builder registered for tool: nonexistent',
    );
  });

  it('hasBuilder returns false for unknown tools', () => {
    expect(hasBuilder('nonexistent')).toBe(false);
  });
});
