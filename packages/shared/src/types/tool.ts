/** All available AI tool identifiers */
export type ToolId =
  | 'gif'
  | 'ecommerce'
  | 'wechat'
  | 'xiaohongshu'
  | 'studio'
  | 'mockup'
  | 'portrait'
  | 'aipbr'
  | 'hdr'
  | 'travel'
  | 'cover-maker'
  | 'pawstudio'
  | 'packing'
  | 'storyboard'
  | 'prompt-master';

/** Tool configuration */
export interface ToolConfig {
  readonly id: ToolId;
  readonly name: string;
  readonly nameZh: string;
  readonly description: string;
  readonly descriptionZh: string;
  readonly icon: string;
  readonly defaultCredits: number;
  readonly route: string;
  readonly isEnabled: boolean;
}

/** Base settings shared by all tools */
export interface BaseToolSettings {
  readonly testMode?: boolean;
}

/** GIF tool settings */
export interface GifSettings extends BaseToolSettings {
  readonly spriteSheetSize: number;
  readonly frameCount: number;
  readonly gridSize: string;
  readonly frameDuration: number;
  readonly prompt?: string;
  readonly preset?: string;
}

/** Ecommerce tool settings */
export interface EcommerceSettings extends BaseToolSettings {
  readonly productName?: string;
  readonly imageType: string;
  readonly backgroundStyle: string;
  readonly colorScheme: string;
  readonly headline?: string;
  readonly features?: string;
  readonly ctaText?: string;
}

/** WeChat sticker tool settings */
export interface WechatSettings extends BaseToolSettings {
  readonly style: string;
  readonly backgroundColor: string;
  readonly theme?: string;
}

/** Xiaohongshu cover tool settings */
export interface XiaohongshuSettings extends BaseToolSettings {
  readonly topic?: string;
  readonly pageCount: number;
}

/** Virtual studio tool settings */
export interface StudioSettings extends BaseToolSettings {
  readonly lens: string;
  readonly scene: string;
  readonly sceneOption?: string;
  readonly light: string;
  readonly horizontalAngle: number;
  readonly verticalAngle: number;
  readonly ratio: string;
}

/** Mockup tool settings */
export interface MockupSettings extends BaseToolSettings {
  readonly template?: string;
  readonly ratio: string;
}

/** Portrait tool settings */
export interface PortraitSettings extends BaseToolSettings {
  readonly photographyStyle?: string;
  readonly category?: string;
}

/** AI PBR material tool settings */
export interface AipbrSettings extends BaseToolSettings {
  readonly materialPreset: string;
  readonly surfaceEffects: readonly string[];
  readonly customEffect?: string;
  readonly targetObject?: string;
  readonly quality: string;
}

/** HDR environment map tool settings */
export interface HdrSettings extends BaseToolSettings {
  readonly quality: string;
  readonly exposure: number;
  readonly highlightBoost: number;
  readonly gamma: number;
}

/** Travel photo tool settings */
export interface TravelSettings extends BaseToolSettings {
  readonly city: string;
  readonly season: string;
  readonly weather: string;
  readonly timeOfDay: string;
  readonly year?: number;
}

/** Cover maker tool settings */
export interface CoverMakerSettings extends BaseToolSettings {
  readonly coverStyle?: string;
  readonly title?: string;
  readonly subtitle?: string;
}

/** Pet studio tool settings */
export interface PawstudioSettings extends BaseToolSettings {
  readonly outfit: string;
  readonly scene: string;
  readonly expression: string;
  readonly ratio: string;
}

/** Packing design tool settings */
export interface PackingSettings extends BaseToolSettings {
  readonly packageType?: string;
}

/** Storyboard tool settings */
export interface StoryboardSettings extends BaseToolSettings {
  readonly videoType: string;
  readonly customVideoType?: string;
  readonly shotStyle?: string;
  readonly scenes?: readonly string[];
}

/** Prompt master tool settings */
export interface PromptMasterSettings extends BaseToolSettings {
  readonly mode: 'analyze' | 'reverse-image';
  readonly language: 'en' | 'zh';
  readonly text?: string;
}

/** Union type for all tool settings */
export type ToolSettings =
  | GifSettings
  | EcommerceSettings
  | WechatSettings
  | XiaohongshuSettings
  | StudioSettings
  | MockupSettings
  | PortraitSettings
  | AipbrSettings
  | HdrSettings
  | TravelSettings
  | CoverMakerSettings
  | PawstudioSettings
  | PackingSettings
  | StoryboardSettings
  | PromptMasterSettings;
