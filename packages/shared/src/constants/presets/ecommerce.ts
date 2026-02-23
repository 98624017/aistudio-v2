export const IMAGE_TYPES = ['hero', 'detail', 'feature', 'scene', 'marketing'] as const;
export type ImageType = (typeof IMAGE_TYPES)[number];

export const BACKGROUND_STYLES = ['gradient', 'solid', 'minimal', 'abstract', 'studio'] as const;
export type BackgroundStyle = (typeof BACKGROUND_STYLES)[number];

export const COLOR_SCHEMES = ['auto', 'warm', 'cool', 'vibrant', 'monochrome'] as const;
export type ColorScheme = (typeof COLOR_SCHEMES)[number];
