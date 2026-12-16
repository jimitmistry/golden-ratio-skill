/**
 * FibonacciProgressArc
 *
 * Live progress (0–1) on the Fibonacci spiral. The spiral grows from the inside
 * out as the work advances and follows every update smoothly; the percentage
 * sits in the largest golden square and the eye pulses once it completes.
 *
 *   <FibonacciProgressArc progress={0.62} label="Rendering" />
 */

import type { CSSProperties } from "react";
import { GOLD } from "../core/color";
import { SpiralGauge } from "./SpiralGauge";

export interface FibonacciProgressArcProps {
  /** 0 (not started) to 1 (done). */
  progress: number;
  /** Caption under the percentage. @default "In progress" / "Complete" */
  label?: string;
  /** @default gold */
  color?: string;
  /** Line width in gauge units (the gauge is 160 wide). @default 1.2 */
  strokeWidth?: number;
  /** @default true */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function FibonacciProgressArc({
  progress, label, color = GOLD, strokeWidth = 1.2, animated = true, className, style,
}: FibonacciProgressArcProps) {
  const p = Math.max(0, Math.min(1, progress));
  const done = p >= 1;
  return (
    <SpiralGauge
      value={p}
      countTo={p * 100}
      headline={n => `${Math.round(n)}%`}
      caption={label ?? (done ? "Complete" : "In progress")}
      color={color}
      strokeWidth={strokeWidth}
      trackOpacity={0.14}
      pulse={done}
      mapping="length"
      live
      animated={animated}
      delay={0}
      duration={1.4}
      ariaProps={{
        role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100,
        "aria-valuenow": Math.round(p * 100), "aria-label": label ?? "Progress",
      }}
      className={className}
      style={style}
    />
  );
}
