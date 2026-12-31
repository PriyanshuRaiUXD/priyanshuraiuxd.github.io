import type { StopDef } from './types';

export const W = 1440, H = 810;
export const wide = (s: StopDef) => s.w ?? W;
/** where the golden line runs when a screen does not say anything else */
export const LEVEL = 258;
