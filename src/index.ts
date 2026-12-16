/**
 * golden-ratio-ui
 *
 *   import { FibonacciSpiral, GoldenRatioOverlay, FibonacciScoreArc } from "golden-ratio-ui";
 *   import { fibonacciTiling, spiralSvg } from "golden-ratio-ui/core";   // no React needed
 */

export { FibonacciSpiral, SPIRAL_DEFAULTS } from "./react/FibonacciSpiral";
export type { FibonacciSpiralProps } from "./react/FibonacciSpiral";
export { GoldenRatioOverlay } from "./react/GoldenRatioOverlay";
export type { GoldenRatioOverlayProps } from "./react/GoldenRatioOverlay";
export { FibonacciScoreArc } from "./react/FibonacciScoreArc";
export type { FibonacciScoreArcProps } from "./react/FibonacciScoreArc";
export { FibonacciConfidenceRing } from "./react/FibonacciConfidenceRing";
export type { FibonacciConfidenceRingProps } from "./react/FibonacciConfidenceRing";
export { FibonacciProgressArc } from "./react/FibonacciProgressArc";
export type { FibonacciProgressArcProps } from "./react/FibonacciProgressArc";
export { FibonacciLoader } from "./react/FibonacciLoader";
export type { FibonacciLoaderProps } from "./react/FibonacciLoader";
export { FibonacciScaleBar, uniqueFibonacci } from "./react/FibonacciScaleBar";
export type { FibonacciScaleBarProps } from "./react/FibonacciScaleBar";
export { FibonacciMetricGrid, METRIC_GRID_SLOTS } from "./react/FibonacciMetricGrid";
export type { FibonacciMetricGridProps } from "./react/FibonacciMetricGrid";
export { useFibonacciLayout } from "./react/useFibonacciLayout";
export type { FibonacciSlot, UseFibonacciLayoutResult } from "./react/useFibonacciLayout";

export * from "./core";
