import type { ToolId } from '@aistudio/shared';
import type { PromptBuilder } from '../base';

import { GifPromptBuilder } from './gif';
import { EcommercePromptBuilder } from './ecommerce';
import { WechatPromptBuilder } from './wechat';
import { XiaohongshuPromptBuilder } from './xiaohongshu';
import { StudioPromptBuilder } from './studio';
import { MockupPromptBuilder } from './mockup';
import { PortraitPromptBuilder } from './portrait';
import { AIPBRPromptBuilder } from './aipbr';
import { HDRPromptBuilder } from './hdr';
import { TravelPromptBuilder } from './travel';
import { CoverMakerPromptBuilder } from './cover-maker';
import { PawStudioPromptBuilder } from './pawstudio';
import { PackingPromptBuilder } from './packing';
import { StoryboardPromptBuilder } from './storyboard';
import { PromptMasterPromptBuilder } from './prompt-master';

/** Registry of prompt builders by tool ID */
const builderRegistry = new Map<string, PromptBuilder>();

/** Register a prompt builder for a tool */
export function registerBuilder(builder: PromptBuilder): void {
  builderRegistry.set(builder.toolId, builder);
}

/** Get the prompt builder for a specific tool */
export function getBuilder(toolId: ToolId): PromptBuilder {
  const builder = builderRegistry.get(toolId);
  if (!builder) {
    throw new Error(`No prompt builder registered for tool: ${toolId}`);
  }
  return builder;
}

/** Check if a builder is registered for a tool */
export function hasBuilder(toolId: string): boolean {
  return builderRegistry.has(toolId);
}

// Register all 15 prompt builders
registerBuilder(new GifPromptBuilder());
registerBuilder(new EcommercePromptBuilder());
registerBuilder(new WechatPromptBuilder());
registerBuilder(new XiaohongshuPromptBuilder());
registerBuilder(new StudioPromptBuilder());
registerBuilder(new MockupPromptBuilder());
registerBuilder(new PortraitPromptBuilder());
registerBuilder(new AIPBRPromptBuilder());
registerBuilder(new HDRPromptBuilder());
registerBuilder(new TravelPromptBuilder());
registerBuilder(new CoverMakerPromptBuilder());
registerBuilder(new PawStudioPromptBuilder());
registerBuilder(new PackingPromptBuilder());
registerBuilder(new StoryboardPromptBuilder());
registerBuilder(new PromptMasterPromptBuilder());

// Re-export all builder classes
export { GifPromptBuilder } from './gif';
export { EcommercePromptBuilder } from './ecommerce';
export { WechatPromptBuilder } from './wechat';
export { XiaohongshuPromptBuilder } from './xiaohongshu';
export { StudioPromptBuilder } from './studio';
export { MockupPromptBuilder } from './mockup';
export { PortraitPromptBuilder } from './portrait';
export { AIPBRPromptBuilder } from './aipbr';
export { HDRPromptBuilder } from './hdr';
export { TravelPromptBuilder } from './travel';
export { CoverMakerPromptBuilder } from './cover-maker';
export { PawStudioPromptBuilder } from './pawstudio';
export { PackingPromptBuilder } from './packing';
export { StoryboardPromptBuilder } from './storyboard';
export { PromptMasterPromptBuilder } from './prompt-master';
