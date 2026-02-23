export interface MaterialPreset { readonly id: string; readonly name: string; readonly nameZh: string; readonly promptHint: string; readonly category: string; }
export interface SurfaceEffect { readonly id: string; readonly name: string; readonly nameZh: string; readonly promptHint: string; }

export const MATERIAL_PRESETS: readonly MaterialPreset[] = [
  { id: 'polished-metal', name: 'Polished Metal', nameZh: '抛光金属', promptHint: 'highly polished metallic surface with mirror-like reflection', category: 'metal' },
  { id: 'brushed-metal', name: 'Brushed Metal', nameZh: '拉丝金属', promptHint: 'brushed metal surface with directional grain pattern', category: 'metal' },
  { id: 'rusty-metal', name: 'Rusty Metal', nameZh: '锈蚀金属', promptHint: 'corroded rusty metal with oxidation and patina', category: 'metal' },
  { id: 'cotton-fabric', name: 'Cotton Fabric', nameZh: '棉布', promptHint: 'woven cotton fabric with visible thread texture', category: 'fabric' },
  { id: 'silk', name: 'Silk', nameZh: '丝绸', promptHint: 'smooth lustrous silk fabric with light sheen', category: 'fabric' },
  { id: 'leather', name: 'Leather', nameZh: '皮革', promptHint: 'genuine leather surface with natural grain pattern', category: 'fabric' },
  { id: 'marble', name: 'Marble', nameZh: '大理石', promptHint: 'polished marble surface with natural veining', category: 'stone' },
  { id: 'granite', name: 'Granite', nameZh: '花岗岩', promptHint: 'granite stone surface with crystalline speckled pattern', category: 'stone' },
  { id: 'concrete', name: 'Concrete', nameZh: '混凝土', promptHint: 'raw concrete surface with aggregate texture', category: 'stone' },
  { id: 'oak-wood', name: 'Oak Wood', nameZh: '橡木', promptHint: 'natural oak wood with prominent grain rings', category: 'wood' },
  { id: 'walnut-wood', name: 'Walnut Wood', nameZh: '胡桃木', promptHint: 'rich dark walnut wood with swirling grain', category: 'wood' },
  { id: 'bamboo', name: 'Bamboo', nameZh: '竹材', promptHint: 'natural bamboo surface with segmented nodes', category: 'wood' },
  { id: 'clear-glass', name: 'Clear Glass', nameZh: '透明玻璃', promptHint: 'transparent clear glass with subtle refraction', category: 'glass' },
  { id: 'frosted-glass', name: 'Frosted Glass', nameZh: '磨砂玻璃', promptHint: 'frosted translucent glass with diffused light', category: 'glass' },
  { id: 'ceramic', name: 'Ceramic', nameZh: '陶瓷', promptHint: 'glazed ceramic surface with smooth glossy finish', category: 'ceramic' },
  { id: 'terracotta', name: 'Terracotta', nameZh: '陶土', promptHint: 'unglazed terracotta with earthy matte texture', category: 'ceramic' },
] as const;

export const SURFACE_EFFECTS: readonly SurfaceEffect[] = [
  { id: 'worn', name: 'Worn', nameZh: '磨损', promptHint: 'showing signs of wear and age with smooth edges' },
  { id: 'weathered', name: 'Weathered', nameZh: '风化', promptHint: 'weathered and aged by natural elements' },
  { id: 'cracked', name: 'Cracked', nameZh: '裂纹', promptHint: 'surface cracking pattern with visible fractures' },
] as const;

export const PBR_QUALITIES = ['2K', '4K'] as const;
export type PBRQuality = (typeof PBR_QUALITIES)[number];

export const PBR_OUTPUT_CHANNELS = ['color', 'roughness', 'metalness', 'normal'] as const;
export type PBRChannel = (typeof PBR_OUTPUT_CHANNELS)[number];
