export const HDR_QUALITIES = ['2K', '4K'] as const;
export type HDRQuality = (typeof HDR_QUALITIES)[number];

export const HDR_DEFAULTS = {
  exposure: 1.5,
  gamma: 2.2,
  highlightBoost: 1.0,
} as const;

export const HDR_EXPOSURE_RANGE = { min: 0.5, max: 3.0, step: 0.1 } as const;
export const HDR_GAMMA_RANGE = { min: 1.0, max: 3.0, step: 0.1 } as const;
export const HDR_HIGHLIGHT_RANGE = { min: 0.5, max: 2.0, step: 0.1 } as const;
