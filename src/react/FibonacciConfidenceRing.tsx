/**
 * FibonacciConfidenceRing
 *
 * A FibonacciScoreArc that also shows how certain the score is. Confidence
 * (0–1) sets how strongly the unfilled spiral shows through, and the caption
 * says it in words: a solid track reads as a complete measurement, a ghostly
 * one as an estimate.
 *
 *   <FibonacciConfidenceRing score={7.4} confidence={0.85} />
 *   <FibonacciConfidenceRing score={6.1} confidence={0.4} confidenceLabel="Estimated" />
 */

import type { CSSProperties } from "react";
import { GOLD } from "../core/color";
import { SpiralGauge } from "./SpiralGauge";

export interface FibonacciConfidenceRingProps {
  score: number;
  /** @default 10 */
  maxScore?: number;
  /** Certainty of the score, 0–1. @default 1 */
  confidence?: number;
  /** Words for the confidence, shown with the percentage, e.g. "Estimated". */
  confidenceLabel?: string;
  /** @default 1 */
  decimals?: number;
  /** @default gold */
  color?: string;
  /** Line width in gauge units (the gauge is 160 wide). @default 1.2 */
  strokeWidth?: number;
  /** @default true */
  animated?: boolean;
  /** @default 0 */
  delay?: number;
  /** @default 1.6 */
  duration?: number;
  className?: string;
  style?: CSSProperties;
}

export function FibonacciConfidenceRing({
  score, maxScore = 10, confidence = 1, confidenceLabel, decimals = 1, color = GOLD, strokeWidth = 1.2,
  animated = true, delay = 0, duration = 1.6, className, style,
}: FibonacciConfidenceRingProps) {
  const clamped = Math.max(0, Math.min(maxScore, score));
  const certainty = Math.max(0, Math.min(1, confidence));
  const pct = Math.round(certainty * 100);
  const caption = confidenceLabel ? `${confidenceLabel} · ${pct}%` : `${pct}% confidence`;
  return (
    <SpiralGauge
      value={clamped / maxScore}
      countTo={clamped}
      headline={n => n.toFixed(decimals)}
      caption={caption}
      color={color}
      strokeWidth={strokeWidth}
      trackOpacity={0.04 + certainty * 0.24}
      pulse={certainty >= 0.5}
      mapping="arcs"
      live={false}
      animated={animated}
      delay={delay}
      duration={duration}
      ariaProps={{ role: "img", "aria-label": `${clamped.toFixed(decimals)} out of ${maxScore}, ${pct}% confidence` }}
      className={className}
      style={style}
    />
  );
}
