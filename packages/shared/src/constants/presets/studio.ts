export interface LensOption { readonly id: string; readonly name: string; readonly nameZh: string; }
export interface LightOption { readonly id: string; readonly name: string; readonly nameZh: string; }
export interface RatioOption { readonly id: string; readonly label: string; readonly value: string; }

export const LENSES: readonly LensOption[] = [
  { id: 'standard', name: 'Standard 50mm', nameZh: '标准 50mm' },
  { id: 'wide', name: 'Wide Angle 24mm', nameZh: '广角 24mm' },
  { id: 'telephoto', name: 'Telephoto 85mm', nameZh: '长焦 85mm' },
  { id: 'portrait', name: 'Portrait 105mm', nameZh: '人像 105mm' },
  { id: 'macro', name: 'Macro 100mm', nameZh: '微距 100mm' },
  { id: 'ultra-wide', name: 'Ultra Wide 14mm', nameZh: '超广角 14mm' },
  { id: 'fisheye', name: 'Fisheye 8mm', nameZh: '鱼眼 8mm' },
  { id: 'tilt-shift', name: 'Tilt-Shift 45mm', nameZh: '移轴 45mm' },
  { id: 'anamorphic', name: 'Anamorphic', nameZh: '变形宽银幕' },
] as const;

export const LIGHTS: readonly LightOption[] = [
  { id: 'natural', name: 'Natural Light', nameZh: '自然光' },
  { id: 'studio-soft', name: 'Studio Softbox', nameZh: '棚拍柔光箱' },
  { id: 'rembrandt', name: 'Rembrandt Lighting', nameZh: '伦勃朗光' },
  { id: 'butterfly', name: 'Butterfly Lighting', nameZh: '蝴蝶光' },
  { id: 'rim', name: 'Rim Light', nameZh: '轮廓光' },
  { id: 'split', name: 'Split Lighting', nameZh: '分割光' },
  { id: 'loop', name: 'Loop Lighting', nameZh: '环形光' },
  { id: 'broad', name: 'Broad Lighting', nameZh: '宽光' },
  { id: 'short', name: 'Short Lighting', nameZh: '窄光' },
  { id: 'dramatic', name: 'Dramatic Chiaroscuro', nameZh: '戏剧明暗对比' },
] as const;

export const RATIOS: readonly RatioOption[] = [
  { id: '1:1', label: '1:1', value: '1:1' },
  { id: '3:4', label: '3:4', value: '3:4' },
  { id: '4:3', label: '4:3', value: '4:3' },
  { id: '9:16', label: '9:16', value: '9:16' },
  { id: '16:9', label: '16:9', value: '16:9' },
] as const;
