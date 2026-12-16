/**
 * golden-ratio-ui/core/nature
 *
 * Phyllotaxis: how sunflowers, pinecones and daisies pack their seeds. Each new
 * seed turns by the golden angle (≈ 137.508°, the circle divided in the golden
 * ratio) and sits at a radius proportional to √i, so the seeds fill the disc
 * evenly and the eye sees Fibonacci numbers of spirals (21, 34, 55, 89, …).
 * Vogel, H. (1979). A better way to construct the sunflower head.
 */

import { PHI } from "./math";

/** The golden angle in radians: 2π · (1 − 1/φ) ≈ 2.39996 rad ≈ 137.508°. */
export const GOLDEN_ANGLE = 2 * Math.PI * (1 - 1 / PHI);

export interface PhyllotaxisPoint {
  /** Seed index, 0 at the centre. */
  i: number;
  x: number;
  y: number;
  /** Distance from the centre, 0–1 of `radius`. */
  t: number;
  /** Angle in radians. */
  angle: number;
}

export interface PhyllotaxisOptions {
  /** Centre X. @default 0 */
  cx?: number;
  /** Centre Y. @default 0 */
  cy?: number;
  /** Radius of the outermost seed. @default 1 */
  radius?: number;
  /** Turn between seeds in radians. @default GOLDEN_ANGLE */
  angle?: number;
  /** Rotation of the whole pattern in radians. @default 0 */
  rotation?: number;
}

/** Vogel's model: `count` seeds, seed i at angle i·α and radius R·√(i/(count−1)). */
export function phyllotaxis(count: number, options: PhyllotaxisOptions = {}): PhyllotaxisPoint[] {
  const { cx = 0, cy = 0, radius = 1, angle = GOLDEN_ANGLE, rotation = 0 } = options;
  if (!Number.isInteger(count) || count < 1) throw new RangeError("count must be a positive integer");
  const out: PhyllotaxisPoint[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : Math.sqrt(i / (count - 1));
    const a = i * angle + rotation;
    out.push({ i, x: cx + radius * t * Math.cos(a), y: cy + radius * t * Math.sin(a), t, angle: a });
  }
  return out;
}
