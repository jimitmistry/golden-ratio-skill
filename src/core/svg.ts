/**
 * golden-ratio-ui/core/svg
 *
 * Static SVG export of the golden spiral, as a self-contained string: for share
 * images, print, Open Graph cards, server rendering or any framework.
 */

import { GOLD, withAlpha } from "./color";
import { COMPOSITION_STROKE_WEIGHTS } from "./math";
import { fibonacciTiling, type TilingFit } from "./tiling";

export interface SpiralSvgOptions {
  /** Output width in px. @default 1600 */
  width?: number;
  /** Output height in px. @default 1000 */
  height?: number;
  /** Line colour. @default gold */
  color?: string;
  /** Base line width in px. @default width / 320 */
  strokeWidth?: number;
  /** Draw the φ-division guide lines. @default true */
  showGuideLines?: boolean;
  /** Draw the Fibonacci squares. @default false */
  showTilingSquares?: boolean;
  /** Mark the eye with a dot. @default true */
  showEye?: boolean;
  /** "stretch" fills the frame; "contain" keeps exact squares. @default "stretch" */
  fit?: TilingFit;
  flipX?: boolean;
  flipY?: boolean;
  /** Number of arcs. @default 10 */
  levels?: number;
  /** Optional background fill. */
  background?: string;
}

const n = (v: number) => String(Math.round(v * 100) / 100);

export function spiralSvg(options: SpiralSvgOptions = {}): string {
  const {
    width = 1600, height = 1000, color = GOLD, strokeWidth = width / 320,
    showGuideLines = true, showTilingSquares = false, showEye = true,
    fit = "stretch", flipX = false, flipY = false, levels = 10, background,
  } = options;

  const t = fibonacciTiling(width, height, { fit, flipX, flipY, levels });
  const parts: string[] = [];
  if (background) parts.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);

  if (showGuideLines) {
    const line = (x1: number, y1: number, x2: number, y2: number) =>
      `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${withAlpha(color, 0.18)}" stroke-width="${n(strokeWidth * 0.5)}"/>`;
    for (const x of t.divisions.vertical) parts.push(line(x, 0, x, height));
    for (const y of t.divisions.horizontal) parts.push(line(0, y, width, y));
  }
  if (showTilingSquares) {
    t.squares.forEach((q, i) => parts.push(
      `<rect x="${n(q.x)}" y="${n(q.y)}" width="${n(q.width)}" height="${n(q.height)}" fill="none" stroke="${withAlpha(color, 0.2 - (i / Math.max(1, t.squares.length - 1)) * 0.12)}" stroke-width="${n(strokeWidth * 0.5)}"/>`));
  }
  t.squares.forEach((q, i) => parts.push(
    `<path d="${q.arc.d}" fill="none" stroke="${color}" stroke-width="${n(strokeWidth * COMPOSITION_STROKE_WEIGHTS[Math.min(i, COMPOSITION_STROKE_WEIGHTS.length - 1)])}" stroke-linecap="round"/>`));
  if (showEye) parts.push(`<circle cx="${n(t.eye.x)}" cy="${n(t.eye.y)}" r="${n(strokeWidth * 2.2)}" fill="${color}"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${parts.join("")}</svg>`;
}
