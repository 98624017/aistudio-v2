import { describe, it, expect } from "vitest";

import { GifPromptBuilder } from "../../../services/prompt/builders/gif";
import { EcommercePromptBuilder } from "../../../services/prompt/builders/ecommerce";
import { WechatPromptBuilder } from "../../../services/prompt/builders/wechat";
import { XiaohongshuPromptBuilder } from "../../../services/prompt/builders/xiaohongshu";
import { StudioPromptBuilder } from "../../../services/prompt/builders/studio";
import { MockupPromptBuilder } from "../../../services/prompt/builders/mockup";
import { PortraitPromptBuilder } from "../../../services/prompt/builders/portrait";
import { AIPBRPromptBuilder } from "../../../services/prompt/builders/aipbr";
import { HDRPromptBuilder } from "../../../services/prompt/builders/hdr";
import { TravelPromptBuilder } from "../../../services/prompt/builders/travel";
import { CoverMakerPromptBuilder } from "../../../services/prompt/builders/cover-maker";
import { PawStudioPromptBuilder } from "../../../services/prompt/builders/pawstudio";
import { PackingPromptBuilder } from "../../../services/prompt/builders/packing";
import { StoryboardPromptBuilder } from "../../../services/prompt/builders/storyboard";
import { PromptMasterPromptBuilder } from "../../../services/prompt/builders/prompt-master";

/**
 * Test all prompt builders. Each builder shares the same abstract interface,
 * so we verify toolId, system prompt, and user prompt generation for each.
 */
const builderTests: Array<{
  name: string;
  Builder: new () => InstanceType<typeof GifPromptBuilder>;
  expectedToolId: string;
  sampleSettings: Record<string, unknown>;
  sampleInput?: string;
}> = [
  {
    name: "GifPromptBuilder",
    Builder: GifPromptBuilder as any,
    expectedToolId: "gif",
    sampleSettings: { preset: "bounce", frameDuration: 100 },
    sampleInput: "A cat jumping",
  },
  {
    name: "EcommercePromptBuilder",
    Builder: EcommercePromptBuilder as any,
    expectedToolId: "ecommerce",
    sampleSettings: {
      productName: "Headphones",
      imageType: "hero",
      backgroundStyle: "gradient",
    },
    sampleInput: "Premium wireless headphones",
  },
  {
    name: "WechatPromptBuilder",
    Builder: WechatPromptBuilder as any,
    expectedToolId: "wechat",
    sampleSettings: { style: "minimal" },
    sampleInput: "New Year greeting",
  },
  {
    name: "XiaohongshuPromptBuilder",
    Builder: XiaohongshuPromptBuilder as any,
    expectedToolId: "xiaohongshu",
    sampleSettings: { style: "trendy" },
    sampleInput: "Travel diary",
  },
  {
    name: "StudioPromptBuilder",
    Builder: StudioPromptBuilder as any,
    expectedToolId: "studio",
    sampleSettings: { lens: "50mm", scene: "indoor", light: "natural" },
    sampleInput: "Portrait photography",
  },
  {
    name: "MockupPromptBuilder",
    Builder: MockupPromptBuilder as any,
    expectedToolId: "mockup",
    sampleSettings: { template: "phone", ratio: "16:9" },
    sampleInput: "App screenshot on iPhone",
  },
  {
    name: "PortraitPromptBuilder",
    Builder: PortraitPromptBuilder as any,
    expectedToolId: "portrait",
    sampleSettings: { photographyStyle: "oil painting", category: "artistic" },
    sampleInput: "A distinguished gentleman",
  },
  {
    name: "AIPBRPromptBuilder",
    Builder: AIPBRPromptBuilder as any,
    expectedToolId: "aipbr",
    sampleSettings: {
      materialPreset: "metal",
      quality: "high",
      targetObject: "sphere",
    },
    sampleInput: "Brushed aluminum texture",
  },
  {
    name: "HDRPromptBuilder",
    Builder: HDRPromptBuilder as any,
    expectedToolId: "hdr",
    sampleSettings: { quality: "high", exposure: 1.5 },
    sampleInput: "Mountain sunset",
  },
  {
    name: "TravelPromptBuilder",
    Builder: TravelPromptBuilder as any,
    expectedToolId: "travel",
    sampleSettings: { city: "Paris", season: "summer", timeOfDay: "sunset" },
    sampleInput: "Eiffel Tower at sunset",
  },
  {
    name: "CoverMakerPromptBuilder",
    Builder: CoverMakerPromptBuilder as any,
    expectedToolId: "cover-maker",
    sampleSettings: { coverStyle: "modern", title: "My Channel" },
    sampleInput: "Tech review channel banner",
  },
  {
    name: "PawStudioPromptBuilder",
    Builder: PawStudioPromptBuilder as any,
    expectedToolId: "pawstudio",
    sampleSettings: {
      outfit: "astronaut",
      scene: "space station",
      expression: "happy",
    },
    sampleInput: "Professional pet portrait",
  },
  {
    name: "PackingPromptBuilder",
    Builder: PackingPromptBuilder as any,
    expectedToolId: "packing",
    sampleSettings: { packageType: "box", style: "premium" },
    sampleInput: "Luxury perfume packaging",
  },
  {
    name: "StoryboardPromptBuilder",
    Builder: StoryboardPromptBuilder as any,
    expectedToolId: "storyboard",
    sampleSettings: { videoType: "commercial", shotStyle: "wide angle" },
    sampleInput: "A hero saves the city",
  },
  {
    name: "PromptMasterPromptBuilder",
    Builder: PromptMasterPromptBuilder as any,
    expectedToolId: "prompt-master",
    sampleSettings: {
      mode: "analyze",
      text: "A beautiful sunset over the ocean",
      language: "en",
    },
    sampleInput: "Help me write a better prompt",
  },
];

describe("Prompt builders", () => {
  for (const {
    name,
    Builder,
    expectedToolId,
    sampleSettings,
    sampleInput,
  } of builderTests) {
    describe(name, () => {
      const builder = new Builder();

      it(`has toolId "${expectedToolId}"`, () => {
        expect(builder.toolId).toBe(expectedToolId);
      });

      it("builds a non-empty system prompt", () => {
        const systemPrompt = builder.buildSystemPrompt(sampleSettings);
        expect(typeof systemPrompt).toBe("string");
        expect(systemPrompt.length).toBeGreaterThan(0);
      });

      it("builds a user prompt with settings", () => {
        const userPrompt = builder.buildUserPrompt(sampleSettings, sampleInput);
        expect(typeof userPrompt).toBe("string");
        expect(userPrompt.length).toBeGreaterThan(0);
      });

      it("builds a user prompt without user input", () => {
        const userPrompt = builder.buildUserPrompt(sampleSettings);
        expect(typeof userPrompt).toBe("string");
        expect(userPrompt.length).toBeGreaterThan(0);
      });

      it("builds a user prompt with empty settings", () => {
        const userPrompt = builder.buildUserPrompt({}, sampleInput);
        expect(typeof userPrompt).toBe("string");
      });

      it("builds a system prompt with empty settings", () => {
        const systemPrompt = builder.buildSystemPrompt({});
        expect(typeof systemPrompt).toBe("string");
        expect(systemPrompt.length).toBeGreaterThan(0);
      });
    });
  }
});
