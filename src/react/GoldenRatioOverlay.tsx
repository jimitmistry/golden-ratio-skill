/**
 * GoldenRatioOverlay
 *
 * A static composition guide: the φ-division lines (at 1/φ ≈ 61.8% and
 * 1 − 1/φ ≈ 38.2% of the width and height). No animation and no state, so it
 * costs nothing to render. Place it over any positioned container.
 *
 *   <div style={{ position: "relative" }}>
 *     <img src="photo.jpg" style={{ display: "block", width: "100%" }} />
 *     <GoldenRatioOverlay />
 *   </div>
 */

import type { CSSProperties } from "react";
import { PHI_DIVISIONS, VIEWBOX } from "../core/math";
import { OVERLAY_STYLE } from "./shared";

export interface GoldenRatioOverlayProps {
  /** Line colour. @default faint gold */
  color?: string;
  /** Draw the four φ-division lines. @default true */
  showPrimary?: boolean;
  /** Also draw the mirrored lines, more faintly. @default false */
  showSecondary?: boolean;
  /** Line width in px (does not scale with the container). @default 0.4 */
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}

export function GoldenRatioOverlay({
  color = "rgba(212,175,55,0.12)",
  showPrimary = true,
  showSecondary = false,
  strokeWidth = 0.4,
  className,
  style,
}: GoldenRatioOverlayProps) {
  const { vertical, horizontal } = PHI_DIVISIONS;
  const { width: W, height: H } = VIEWBOX;

  const primary = showPrimary ? [
    { x1: vertical.primary, y1: 0, x2: vertical.primary, y2: H, opacity: 1 },
    { x1: vertical.secondary, y1: 0, x2: vertical.secondary, y2: H, opacity: 0.6 },
    { x1: 0, y1: horizontal.primary, x2: W, y2: horizontal.primary, opacity: 1 },
    { x1: 0, y1: horizontal.secondary, x2: W, y2: horizontal.secondary, opacity: 0.6 },
  ] : [];
  const secondary = showSecondary ? [
    { x1: W - vertical.primary, y1: 0, x2: W - vertical.primary, y2: H, opacity: 0.35 },
    { x1: W - vertical.secondary, y1: 0, x2: W - vertical.secondary, y2: H, opacity: 0.2 },
    { x1: 0, y1: H - horizontal.primary, x2: W, y2: H - horizontal.primary, opacity: 0.35 },
    { x1: 0, y1: H - horizontal.secondary, x2: W, y2: H - horizontal.secondary, opacity: 0.2 },
  ] : [];
  const lines = [...primary, ...secondary];
  if (lines.length === 0) return null;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={{ ...OVERLAY_STYLE, ...style }}
    >
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={color} strokeWidth={strokeWidth}
          strokeOpacity={l.opacity} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
