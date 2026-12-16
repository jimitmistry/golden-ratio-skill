/**
 * golden-ratio-ui/core: framework-free geometry, timing and SVG export.
 *
 *   import { fibonacciTiling, spiralSvg, phyllotaxis, goldenSplit, PHI } from "golden-ratio-ui/core";
 */

export {
  PHI,
  VIEWBOX,
  FIBONACCI_SCALE_FACTOR,
  SPIRAL_EYE,
  PHI_DIVISIONS,
  FIBONACCI_TILING,
  FIBONACCI_SPIRAL_PATH,
  FIBONACCI_SPIRAL_PATH_REVERSED,
  FIBONACCI_ARC_PATHS,
  FIBONACCI_ARC_PATHS_REVERSED,
  COMPOSITION_STROKE_WEIGHTS,
  REVERSED_STROKE_WEIGHTS,
  FIBONACCI_EASING,
  fibonacciSpring,
  fibonacciStagger,
  goldenSplit,
  PHI_SIZES,
} from "./math";
export { fibonacciTiling, fibonacciNumbers } from "./tiling";
export type { Tiling, TilingArc, TilingSquare, TilingOptions, TilingFit } from "./tiling";
export { GOLDEN_ANGLE, phyllotaxis } from "./nature";
export type { PhyllotaxisPoint, PhyllotaxisOptions } from "./nature";
export { spiralSvg } from "./svg";
export type { SpiralSvgOptions } from "./svg";
export { GOLD, PRESETS, withAlpha } from "./color";
