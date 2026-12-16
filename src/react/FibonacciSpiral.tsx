/**
 * FibonacciSpiral
 *
 * The golden spiral as an animated composition overlay: quarter-circle arcs on
 * the Fibonacci tiling, drawn from the outer sweep inward to the eye. It lays
 * itself out in any frame (aspect ratio, orientation) and the eye can sit in any
 * corner, so it can be placed on the subject of a photograph.
 *
 * Place it inside a positioned container (e.g. `position: relative`) over an
 * image or panel; it fills the container.
 */

import { useId, useMemo } from "react";
import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { GOLD, withAlpha } from "../core/color";
import { COMPOSITION_STROKE_WEIGHTS, FIBONACCI_EASING, fibonacciStagger } from "../core/math";
import { fibonacciTiling, type TilingFit } from "../core/tiling";
import { GlowFilter, OVERLAY_STYLE, useShouldAnimate } from "./shared";

export interface FibonacciSpiralProps {
  /** Width ÷ height of the frame (match your image). @default 1.6 */
  aspectRatio?: number;
  /** "stretch" aligns the tiling with the frame edges; "contain" keeps exact squares. @default "stretch" */
  fit?: TilingFit;
  /** Mirror horizontally, moving the eye to the other side. @default false */
  flipX?: boolean;
  /** Mirror vertically. @default false */
  flipY?: boolean;
  /** Number of arcs. @default 10 */
  levels?: number;
  /**
   * How the spiral draws:
   *  "segmented" (default): arc by arc with Fibonacci-tempo timing, tapering weight and pen-tip flashes.
   *  "smooth": one continuous line whose speed follows the Fibonacci tempo.
   *  "single": one even sweep.
   */
  drawMode?: "segmented" | "smooth" | "single";
  /** Total draw duration in seconds. @default 3.8 */
  duration?: number;
  /** Start delay in seconds. @default 0.18 */
  delay?: number;
  /** Line colour, any CSS colour. @default gold */
  color?: string;
  /** Stroke width in frame units (frame height = 100). @default 0.5 */
  strokeWidth?: number;
  /** Draw the φ-division lines. @default true */
  showGuideLines?: boolean;
  /** Draw the Fibonacci squares. @default false */
  showTilingSquares?: boolean;
  /** Halo and dot at the eye. @default true */
  showEye?: boolean;
  /** Rings radiating from the eye after drawing. @default true */
  showSonarRings?: boolean;
  /** Scale inside the frame, around its centre. @default 1 */
  scale?: number;
  /** Animate on mount. Off automatically when the user prefers reduced motion. @default true */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const SPIRAL_DEFAULTS = {
  aspectRatio: 1.6,
  fit: "stretch" as TilingFit,
  levels: 10,
  drawMode: "segmented" as const,
  duration: 3.8,
  delay: 0.18,
  color: GOLD,
  strokeWidth: 0.5,
  showGuideLines: true,
  showTilingSquares: false,
  showEye: true,
  showSonarRings: true,
  scale: 1,
};

export function FibonacciSpiral({
  aspectRatio = SPIRAL_DEFAULTS.aspectRatio,
  fit = SPIRAL_DEFAULTS.fit,
  flipX = false,
  flipY = false,
  levels = SPIRAL_DEFAULTS.levels,
  drawMode = SPIRAL_DEFAULTS.drawMode,
  duration = SPIRAL_DEFAULTS.duration,
  delay = SPIRAL_DEFAULTS.delay,
  color = SPIRAL_DEFAULTS.color,
  strokeWidth = SPIRAL_DEFAULTS.strokeWidth,
  showGuideLines = SPIRAL_DEFAULTS.showGuideLines,
  showTilingSquares = SPIRAL_DEFAULTS.showTilingSquares,
  showEye = SPIRAL_DEFAULTS.showEye,
  showSonarRings = SPIRAL_DEFAULTS.showSonarRings,
  scale = SPIRAL_DEFAULTS.scale,
  animated = true,
  className,
  style,
}: FibonacciSpiralProps) {
  const anim = useShouldAnimate(animated);
  const H = 100;
  const W = Math.max(10, 100 * aspectRatio);
  const sw = strokeWidth / scale;

  const uid = useId();
  const glowId = `gr-glow-${uid}`;
  const haloId = `gr-halo-${uid}`;

  const tiling = useMemo(() => fibonacciTiling(W, H, { fit, flipX, flipY, levels }), [W, fit, flipX, flipY, levels]);
  const { x: ex, y: ey } = tiling.eye;
  const ns = tiling.squares.map(q => q.n);

  const { durs, delays } = useMemo(() => fibonacciStagger(ns, duration, { delay, overlap: 0.08 }), [ns.join(","), duration, delay]);
  const { smoothPath, smoothTimes } = useMemo(() => {
    const total = ns.reduce((a, b) => a + b, 0);
    const weights = ns.map(n => Math.pow(n, 0.6));
    const wSum = weights.reduce((a, b) => a + b, 0);
    const pathArr = [0], timeArr = [0];
    let pa = 0, ta = 0;
    ns.forEach((n, i) => {
      pa += n / total; ta += weights[i] / wSum;
      pathArr.push(Math.min(1, pa)); timeArr.push(Math.min(1, ta));
    });
    return { smoothPath: pathArr, smoothTimes: timeArr };
  }, [ns.join(",")]);

  const weight = (i: number) => COMPOSITION_STROKE_WEIGHTS[Math.min(i, COMPOSITION_STROKE_WEIGHTS.length - 1)];
  const endAt = delay + duration;
  const centre = `translate(${(W * (1 - scale)) / 2}, ${(H * (1 - scale)) / 2}) scale(${scale})`;

  return (
    <svg className={className} style={{ ...OVERLAY_STYLE, ...style }} viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <GlowFilter id={glowId} deviation={0.55} />
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={withAlpha(color, 0.38)} />
          <stop offset="100%" stopColor={withAlpha(color, 0)} />
        </radialGradient>
      </defs>

      <g transform={centre}>
        {showGuideLines && (
          <>
            {tiling.divisions.vertical.flatMap(x => [x, W - x]).map((x, i) => (
              <line key={`v${i}`} x1={x} y1={0} x2={x} y2={H} stroke={withAlpha(color, i % 2 ? 0.05 : 0.1)}
                strokeWidth={sw * 0.5} vectorEffect="non-scaling-stroke" />
            ))}
            {tiling.divisions.horizontal.flatMap(y => [y, H - y]).map((y, i) => (
              <line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} stroke={withAlpha(color, i % 2 ? 0.05 : 0.1)}
                strokeWidth={sw * 0.5} vectorEffect="non-scaling-stroke" />
            ))}
          </>
        )}

        {showTilingSquares && tiling.squares.map((q, i) => (
          <rect key={`sq-${i}`} x={q.x} y={q.y} width={q.width} height={q.height} fill="none"
            stroke={withAlpha(color, 0.22 - (i / Math.max(1, tiling.squares.length - 1)) * 0.14)} strokeWidth={sw * 0.5} />
        ))}

        {showEye && <circle cx={ex} cy={ey} r={18 / scale} fill={`url(#${haloId})`} />}

        {drawMode === "segmented" && (
          <>
            {tiling.squares.map((q, i) => (
              <motion.path key={`arc-${i}`} d={q.arc.d} fill="none" stroke={color} strokeWidth={sw * weight(i)}
                strokeLinecap="round" filter={`url(#${glowId})`}
                initial={anim ? { pathLength: 0 } : false} animate={{ pathLength: 1 }}
                transition={{ duration: anim ? durs[i] : 0, delay: anim ? delays[i] : 0,
                  ease: i === 0 ? FIBONACCI_EASING.decisiveStroke : FIBONACCI_EASING.organicJoint }} />
            ))}
            {anim && tiling.squares.map((q, i) => (
              <motion.circle key={`tip-${i}`} cx={q.arc.x1} cy={q.arc.y1} r={1.8 / scale} fill={color} filter={`url(#${glowId})`}
                initial={{ opacity: 0 }} animate={{ opacity: [0, 0.85, 0] }}
                transition={{ duration: Math.max(0.12, durs[i] * 0.55), delay: delays[i] + durs[i] * 0.7, times: [0, 0.25, 1], ease: "easeOut" }} />
            ))}
          </>
        )}

        {drawMode !== "segmented" && (
          <motion.path d={tiling.path} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round"
            strokeLinejoin="round" filter={`url(#${glowId})`}
            initial={anim ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: drawMode === "smooth" && anim ? smoothPath : 1, opacity: 1 }}
            transition={drawMode === "smooth"
              ? { duration: anim ? duration : 0, delay: anim ? delay : 0, times: smoothTimes, ease: "linear" }
              : { duration: anim ? duration : 0, delay: anim ? delay : 0, ease: FIBONACCI_EASING.bloom }} />
        )}

        {showEye && (anim ? (
          <motion.circle cx={ex} cy={ey} r={1.6 / scale} fill={color} filter={`url(#${glowId})`}
            initial={{ opacity: 0, r: 1.6 / scale }}
            animate={{ r: [1.6 / scale, 2.6 / scale, 1.6 / scale], opacity: [1, 0.45, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: endAt - 0.1 }} />
        ) : (
          <circle cx={ex} cy={ey} r={1.6 / scale} fill={color} filter={`url(#${glowId})`} />
        ))}

        {showSonarRings && anim && [0, 0.65, 1.3].map((stagger, i) => (
          <motion.circle key={`sonar-${i}`} cx={ex} cy={ey} r={0} fill="none" stroke={withAlpha(color, 0.55)}
            strokeWidth={sw * 0.45} initial={{ r: 0, opacity: 0 }} animate={{ r: [0, 14 / scale], opacity: [0.7, 0] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: "easeOut", delay: endAt + stagger, repeatDelay: 0.4 }} />
        ))}
      </g>
    </svg>
  );
}
