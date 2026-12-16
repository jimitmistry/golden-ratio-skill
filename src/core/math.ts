/**
 * golden-ratio-ui/core/math
 *
 * Shared constants and path builders for every component in the library.
 * Framework-free: no React, no DOM.
 *
 * All coordinate values are in the native 160×100 landscape viewBox.
 * 16:10, a common photographic frame. For other frames see ./tiling.ts.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * ARC SPIRAL MATH
 * ─────────────────────────────────────────────────────────────────────────
 *   Base rectangle: F(11)×F(10) = 89×55, scaled by k = 160/89 ≈ 1.798.
 *   10 quarter-circle arcs (CW, 90°, small-arc flag = 0).
 *
 *   Fib  Side    Square bounds                      Arc center
 *   ───  ──────  ─────────────────────────────────  ────────────────
 *    55  98.88   (0,0.56)→(98.88,99.44)             (98.88, 99.44)
 *    34  61.12   (98.88,0.56)→(160,61.68)           (98.88, 61.68)
 *    21  37.75   (122.25,61.68)→(160,99.43)         (122.25, 61.68)
 *    13  23.37   (98.88,76.06)→(122.25,99.43)       (122.25, 76.06)
 *     8  14.38   (98.88,61.68)→(113.26,76.06)       (113.26, 76.06)
 *     5   8.99   (113.26,61.68)→(122.25,70.67)      (113.26, 70.67)
 *     3   5.39   (116.86,70.67)→(122.25,76.06)      (116.86, 70.67)
 *     2   3.60   (113.26,72.46)→(116.86,76.06)      (116.86, 72.46)
 *     1   1.80   (113.26,70.67)→(115.05,72.46)      (115.05, 72.46)
 *     1   1.80   (115.05,70.67)→(116.86,72.46)      (115.05, 72.46)
 *
 * ─────────────────────────────────────────────────────────────────────────
 * REFERENCES
 * ─────────────────────────────────────────────────────────────────────────
 *   Hambidge, J. (1920). Dynamic Symmetry: The Greek Vase.
 *   Wikipedia: Golden spiral § Approximations of the golden spiral.
 *   SVG arc spec: https://www.w3.org/TR/SVG/paths.html#PathDataBNF
 */

// ─────────────────────────────────────────────────────────────────────────────
// MATHEMATICAL CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/** The golden ratio φ = (1 + √5) / 2 */
export const PHI = 1.6180339887498948482;

/** Native viewBox dimensions. */
export const VIEWBOX = { width: 160, height: 100 } as const;

/** k = 160 / 89: maps the 89×55 Fibonacci rectangle onto the 160×100 viewBox. */
export const FIBONACCI_SCALE_FACTOR = VIEWBOX.width / 89; // ≈ 1.7978

/**
 * The arc-based spiral eye: convergence of the 10 innermost arcs.
 * Position ≈ (72%, 72%) of the frame.
 */
export const SPIRAL_EYE = { x: 115.05, y: 71.57 } as const;

/** φ-division hairline positions derived from the Fibonacci tiling. */
export const PHI_DIVISIONS = {
  vertical:   { primary: 98.88, secondary: 61.12 },
  horizontal: { primary: 61.68, secondary: 38.32 },
} as const;

/** Full Fibonacci square tiling (for consumers that render the square grid). */
export const FIBONACCI_TILING = [
  { n: 55, side: 98.88, x1:   0.00, y1:  0.56, x2:  98.88, y2: 99.44, arcCenter: { x:  98.88, y: 99.44 } },
  { n: 34, side: 61.12, x1:  98.88, y1:  0.56, x2: 160.00, y2: 61.68, arcCenter: { x:  98.88, y: 61.68 } },
  { n: 21, side: 37.75, x1: 122.25, y1: 61.68, x2: 160.00, y2: 99.43, arcCenter: { x: 122.25, y: 61.68 } },
  { n: 13, side: 23.37, x1:  98.88, y1: 76.06, x2: 122.25, y2: 99.43, arcCenter: { x: 122.25, y: 76.06 } },
  { n:  8, side: 14.38, x1:  98.88, y1: 61.68, x2: 113.26, y2: 76.06, arcCenter: { x: 113.26, y: 76.06 } },
  { n:  5, side:  8.99, x1: 113.26, y1: 61.68, x2: 122.25, y2: 70.67, arcCenter: { x: 113.26, y: 70.67 } },
  { n:  3, side:  5.39, x1: 116.86, y1: 70.67, x2: 122.25, y2: 76.06, arcCenter: { x: 116.86, y: 70.67 } },
  { n:  2, side:  3.60, x1: 113.26, y1: 72.46, x2: 116.86, y2: 76.06, arcCenter: { x: 116.86, y: 72.46 } },
  { n:  1, side:  1.80, x1: 113.26, y1: 70.67, x2: 115.05, y2: 72.46, arcCenter: { x: 115.05, y: 72.46 } },
  { n:  1, side:  1.80, x1: 115.05, y1: 70.67, x2: 116.86, y2: 72.46, arcCenter: { x: 115.05, y: 72.46 } },
] as const;

/**
 * The arc-based composition spiral path (static — no runtime cost).
 * 10 × 90° CW arcs, starting at bottom-left, converging at SPIRAL_EYE.
 * Use FIBONACCI_ARC_PATHS for per-arc animation control.
 */
export const FIBONACCI_SPIRAL_PATH =
  "M 0 99.44" +
  " A 98.88 98.88 0 0 1  98.88  0.56" +   // n=55
  " A 61.12 61.12 0 0 1 160    61.68" +   // n=34
  " A 37.75 37.75 0 0 1 122.25 99.43" +   // n=21
  " A 23.37 23.37 0 0 1  98.88 76.06" +   // n=13
  " A 14.38 14.38 0 0 1 113.26 61.68" +   // n=8
  " A  8.99  8.99 0 0 1 122.25 70.67" +   // n=5
  " A  5.39  5.39 0 0 1 116.86 76.06" +   // n=3
  " A  3.60  3.60 0 0 1 113.26 72.46" +   // n=2
  " A  1.80  1.80 0 0 1 115.05 70.67" +   // n=1
  " A  1.80  1.80 0 0 1 116.86 72.46";    // n=1 (eye)

/**
 * The reversed composition spiral: starts at the eye (SPIRAL_EYE) and expands
 * outward. Each arc is the CCW inverse of its counterpart in FIBONACCI_SPIRAL_PATH.
 * Used by FibonacciScoreArc to reveal the spiral inside-out — score 1 shows
 * just the tiny innermost curl; score 10 reveals the full grand sweep.
 *
 * Verification: each arc is a CCW (sweep-flag=0) quarter-circle with the same
 * radius as the original CW arc, tracing the identical geometric curve in reverse.
 */
export const FIBONACCI_SPIRAL_PATH_REVERSED =
  "M 116.86 72.46" +
  " A  1.80  1.80 0 0 0 115.05 70.67" +   // n=1 (innermost — eye)
  " A  1.80  1.80 0 0 0 113.26 72.46" +   // n=1
  " A  3.60  3.60 0 0 0 116.86 76.06" +   // n=2
  " A  5.39  5.39 0 0 0 122.25 70.67" +   // n=3
  " A  8.99  8.99 0 0 0 113.26 61.68" +   // n=5
  " A 14.38 14.38 0 0 0  98.88 76.06" +   // n=8
  " A 23.37 23.37 0 0 0 122.25 99.43" +   // n=13
  " A 37.75 37.75 0 0 0 160.00 61.68" +   // n=21
  " A 61.12 61.12 0 0 0  98.88  0.56" +   // n=34
  " A 98.88 98.88 0 0 0   0.00 99.44";    // n=55 (outermost)

/**
 * The 10 arcs as individual path strings, each with its own M-command so it
 * can be animated independently. `tipX/tipY` is the arc's endpoint — used to
 * place the pen-tip flash circle exactly where the line arrives.
 *
 * Order: outside-in (n=55 first, n=1 last) — the spiral draws from the grand
 * outer sweep inward to the focal-point eye.
 */
export const FIBONACCI_ARC_PATHS = [
  { n: 55, d: "M   0.00  99.44 A  98.88  98.88 0 0 1  98.88   0.56", tipX:  98.88, tipY:   0.56 },
  { n: 34, d: "M  98.88   0.56 A  61.12  61.12 0 0 1 160.00  61.68", tipX: 160.00, tipY:  61.68 },
  { n: 21, d: "M 160.00  61.68 A  37.75  37.75 0 0 1 122.25  99.43", tipX: 122.25, tipY:  99.43 },
  { n: 13, d: "M 122.25  99.43 A  23.37  23.37 0 0 1  98.88  76.06", tipX:  98.88, tipY:  76.06 },
  { n:  8, d: "M  98.88  76.06 A  14.38  14.38 0 0 1 113.26  61.68", tipX: 113.26, tipY:  61.68 },
  { n:  5, d: "M 113.26  61.68 A   8.99   8.99 0 0 1 122.25  70.67", tipX: 122.25, tipY:  70.67 },
  { n:  3, d: "M 122.25  70.67 A   5.39   5.39 0 0 1 116.86  76.06", tipX: 116.86, tipY:  76.06 },
  { n:  2, d: "M 116.86  76.06 A   3.60   3.60 0 0 1 113.26  72.46", tipX: 113.26, tipY:  72.46 },
  { n:  1, d: "M 113.26  72.46 A   1.80   1.80 0 0 1 115.05  70.67", tipX: 115.05, tipY:  70.67 },
  { n:  1, d: "M 115.05  70.67 A   1.80   1.80 0 0 1 116.86  72.46", tipX: 116.86, tipY:  72.46 },
] as const;

/**
 * The 10 arcs in REVERSED order (inside-out: eye → outer sweep).
 * Each arc is the CCW inverse of its FIBONACCI_ARC_PATHS counterpart.
 *
 * Used by FibonacciScoreArc: index 0 = score 1 (innermost), index 9 = score 10.
 * Arc sequence: n=1, n=1, n=2, n=3, n=5, n=8, n=13, n=21, n=34, n=55.
 */
export const FIBONACCI_ARC_PATHS_REVERSED = [
  { n:  1, d: "M 116.86 72.46 A  1.80  1.80 0 0 0 115.05 70.67", tipX: 115.05, tipY: 70.67 },
  { n:  1, d: "M 115.05 70.67 A  1.80  1.80 0 0 0 113.26 72.46", tipX: 113.26, tipY: 72.46 },
  { n:  2, d: "M 113.26 72.46 A  3.60  3.60 0 0 0 116.86 76.06", tipX: 116.86, tipY: 76.06 },
  { n:  3, d: "M 116.86 76.06 A  5.39  5.39 0 0 0 122.25 70.67", tipX: 122.25, tipY: 70.67 },
  { n:  5, d: "M 122.25 70.67 A  8.99  8.99 0 0 0 113.26 61.68", tipX: 113.26, tipY: 61.68 },
  { n:  8, d: "M 113.26 61.68 A 14.38 14.38 0 0 0  98.88 76.06", tipX:  98.88, tipY: 76.06 },
  { n: 13, d: "M  98.88 76.06 A 23.37 23.37 0 0 0 122.25 99.43", tipX: 122.25, tipY: 99.43 },
  { n: 21, d: "M 122.25 99.43 A 37.75 37.75 0 0 0 160.00 61.68", tipX: 160.00, tipY: 61.68 },
  { n: 34, d: "M 160.00 61.68 A 61.12 61.12 0 0 0  98.88  0.56", tipX:  98.88, tipY:  0.56 },
  { n: 55, d: "M  98.88  0.56 A 98.88 98.88 0 0 0   0.00 99.44", tipX:   0.00, tipY: 99.44 },
] as const;

/**
 * Per-arc stroke-width multipliers for the composition variant (outer → inner).
 * Heavier outer arcs establish the composition frame; lighter inner arcs are
 * the precision detail — matches architectural drafting convention.
 */
export const COMPOSITION_STROKE_WEIGHTS = [
  1.50, // n=55 — the grand sweep
  1.30, // n=34
  1.10, // n=21
  1.00, // n=13 — midpoint, baseline
  0.90, // n=8
  0.80, // n=5
  0.70, // n=3
  0.55, // n=2
  0.45, // n=1
  0.40, // n=1 — convergence click
] as const;

/**
 * Per-arc stroke-width multipliers for the reversed (inside-out) spiral.
 * Inner arcs (first revealed at low scores) are thin; outer arcs (revealed only
 * at high scores) are heavy — high scores feel bolder and more expansive.
 */
export const REVERSED_STROKE_WEIGHTS = [
  0.40, // n=1 — convergence click (score 1)
  0.45, // n=1
  0.55, // n=2
  0.70, // n=3
  0.80, // n=5
  0.90, // n=8
  1.00, // n=13
  1.10, // n=21
  1.30, // n=34
  1.50, // n=55 — the grand sweep (score 10)
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION SYSTEM PRIMITIVES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Named cubic-bezier easing curves used throughout the Fibonacci system.
 * Import these instead of hardcoding raw arrays so every component shares
 * the same motion grammar.
 *
 *  decisiveStroke — arc 0 (the grand outer sweep). Snaps in assertively.
 *  organicJoint   — arcs 1–9. Decelerates into its endpoint so the next arc
 *                   accelerates out of the same point — organic velocity handoff.
 *  bloom          — card entrances. Fast start, long elegant settle.
 *  settle         — spring-like overshoot. For interactive hover/tap states.
 */
export const FIBONACCI_EASING = {
  decisiveStroke: [0.22, 1, 0.36, 1]    as [number,number,number,number],
  organicJoint:   [0.40, 0, 0.60, 1]    as [number,number,number,number],
  bloom:          [0.16, 1, 0.30, 1]    as [number,number,number,number],
  settle:         [0.34, 1.56, 0.64, 1] as [number,number,number,number],
} as const;

/**
 * The library's spring preset for Motion.
 * stiffness = 233 (F13) and damping = 34 (F9) keep every number in the motion
 * system in one family. Physically it is a slightly overdamped spring
 * (damping ratio ≈ 1.11): it settles quickly with no visible bounce.
 *
 * Usage: `transition={{ ...fibonacciSpring }}`
 */
export const fibonacciSpring = {
  type:      "spring",
  stiffness: 233, // F(13)
  damping:   34,  // F(9)
  mass:      1,
} as const;

/**
 * Fibonacci-tempo stagger: distributes `budget` seconds across `ns` elements
 * using n^0.6 power-law weighting. Outer elements (large n) take proportionally
 * more time; inner elements (small n) complete faster — matching the visual
 * rhythm where big sweeps are slow and small details are quick.
 *
 * @param ns      Array of Fibonacci n-values driving the weights
 * @param budget  Total duration budget in seconds
 * @param options delay   — absolute start offset in seconds (default 0)
 *                overlap — fraction of each duration by which the next element
 *                          starts early, eliminating visible gaps (default 0.08)
 *
 * @returns durs    Per-element duration in seconds
 *          delays  Per-element absolute start time in seconds
 */
export function fibonacciStagger(
  ns:      readonly number[],
  budget:  number,
  options: { delay?: number; overlap?: number } = {},
): { durs: number[]; delays: number[] } {
  const { delay = 0, overlap = 0.08 } = options;
  const weights = ns.map(n => Math.pow(n, 0.6));
  const wSum    = weights.reduce((a, b) => a + b, 0);
  const durs    = weights.map(w => (w / wSum) * budget);
  let   cum     = delay;
  const delays: number[] = [];
  for (const d of durs) {
    delays.push(cum);
    cum += d * (1 - overlap);
  }
  return { durs, delays };
}

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT / SPACING UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Splits a dimension at the golden ratio, returning the larger (major) and
 * smaller (minor) parts. major / minor = φ.
 *
 * @example
 *   const { major, minor } = goldenSplit(800); // major≈494, minor≈306
 */
export function goldenSplit(dimension: number): { major: number; minor: number } {
  const major = dimension / PHI; // φ/(1+φ) = 1/φ, so major/minor = φ
  return { major, minor: dimension - major };
}

/**
 * Fibonacci-based size token set.
 * Values ARE Fibonacci numbers — use for font sizes, spacing, icon sizes, etc.
 * Importing from here ensures every usage shares the same mathematical origin
 * as the spiral geometry.
 *
 * xs=8   sm=13  md=21  lg=34  xl=55  2xl=89
 */
export const PHI_SIZES = {
  xs:   8,
  sm:  13,
  md:  21,
  lg:  34,
  xl:  55,
  '2xl': 89,
} as const;
