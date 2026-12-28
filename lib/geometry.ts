export const MAX_BYTES = 1_900_000;
export const MAX_UNIT = 800; // 2 x 800 by 3 x 800 = 1600 x 2400
export const QUALITIES = [0.92, 0.85, 0.78, 0.71, 0.64, 0.57, 0.5, 0.45];

export interface Rect { x: number; y: number; width: number; height: number }

/** Largest centred 4:6 rectangle inside the source. */
export function centerCrop(width: number, height: number): Rect {
  if (width / height > 4 / 6) {
    const w = (height * 4) / 6;
    return { x: (width - w) / 2, y: 0, width: w, height };
  }
  const h = (width * 6) / 4;
  return { x: 0, y: (height - h) / 2, width, height: h };
}

/** Exact 2:3 integer size, capped at 1600 x 2400, never upscaled. */
export function outputSize(crop: Rect, scale = 1) {
  const fit = Math.floor(Math.min(crop.width / 2, crop.height / 3) + 1e-6);
  const unit = Math.max(1, Math.floor(Math.min(fit, MAX_UNIT) * scale));
  return { width: unit * 2, height: unit * 3 };
}
