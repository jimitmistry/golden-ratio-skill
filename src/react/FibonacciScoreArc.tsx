/**
 * FibonacciScoreArc
 *
 * A score shown by revealing the Fibonacci spiral from the inside out: a low
 * score is a small curl, a perfect score is the full sweep, so higher scores
 * literally take up more space. The number sits in the largest golden square
 * and counts up as the spiral draws.
 *
 *   <div style={{ width: 240, height: 150 }}>
 *     <FibonacciScoreArc score={8.4} label="Composition" />
 *   </div>
 */

import type { CSSProperties } from "react";
import { GOLD } from "../core/color";
import { SpiralGauge } from "./SpiralGauge";

export interface FibonacciScoreArcProps {
  /** The score, clamped to [0, maxScore]. */
  score: number;
  /** @default 10 */
  maxScore?: number;
  /** Caption under the number. @default "out of {maxScore}" */
  label?: string;
  /** Decimal places shown. @default 1 */
  decimals?: number;
  /** Line and number colour. @default gold */
  color?: string;
  /** Line width in gauge units (the gauge is 160 wide), before per-arc tapering. @default 1.2 */
  strokeWidth?: number;
  /** Animate on mount (off automatically under reduced motion). @default true */
  animated?: boolean;
  /** Delay before drawing, in seconds. @default 0 */
  delay?: number;
  /** Total draw time in seconds. @default 1.6 */
  duration?: number;
  className?: string;
  style?: CSSProperties;
}

export function FibonacciScoreArc({
  score, maxScore = 10, label, decimals = 1, color = GOLD, strokeWidth = 1.2,
  animated = true, delay = 0, duration = 1.6, className, style,
}: FibonacciScoreArcProps) {
  const clamped = Math.max(0, Math.min(maxScore, score));
  return (
    <SpiralGauge
      value={clamped / maxScore}
      countTo={clamped}
      headline={n => n.toFixed(decimals)}
      caption={label ?? `out of ${maxScore}`}
      color={color}
      strokeWidth={strokeWidth}
      trackOpacity={0.16}
      pulse
      mapping="arcs"
      live={false}
      animated={animated}
      delay={delay}
      duration={duration}
      ariaProps={{ role: "img", "aria-label": `${label ? `${label}: ` : ""}${clamped.toFixed(decimals)} out of ${maxScore}` }}
      className={className}
      style={style}
    />
  );
}
