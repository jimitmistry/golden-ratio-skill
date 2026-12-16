/**
 * FibonacciMetricGrid
 *
 * A layout, not a card: it places up to five children in the five largest
 * Fibonacci rectangles (n = 55, 34, 21, 13, 8) of its container and draws thin
 * construction lines around them. Children keep their own look; the grid only
 * decides position and size.
 *
 *   ┌──────────────────────────────┬───────────────────┐
 *   │                              │     slot 1        │
 *   │          slot 0              ├──────────┬────────┤
 *   │         (primary)            │  slot 2  │ slot 3 │
 *   │                              │          ├────────┤
 *   │                              │          │ slot 4 │
 *   └──────────────────────────────┴──────────┴────────┘
 *
 *   <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
 *     <FibonacciMetricGrid>
 *       <MainCard />
 *       <StatCard label="Light" value={8.1} />
 *       <StatCard label="Space" value={6.5} />
 *       <StatCard label="Noise" value={7.8} />
 *     </FibonacciMetricGrid>
 *   </div>
 *
 * The container needs a size (explicit height or aspect-ratio). Extra children
 * beyond five are ignored; empty slots show only their outline.
 */

import { Children, useId, useMemo } from "react";
import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { withAlpha } from "../core/color";
import { FIBONACCI_EASING, FIBONACCI_TILING, VIEWBOX, fibonacciStagger } from "../core/math";
import { FILL_STYLE, useShouldAnimate } from "./shared";

/** The five slots as percentages of the container. */
export const METRIC_GRID_SLOTS = FIBONACCI_TILING.slice(0, 5).map(sq => ({
  n: sq.n,
  left: (sq.x1 / VIEWBOX.width) * 100,
  top: (sq.y1 / VIEWBOX.height) * 100,
  width: ((sq.x2 - sq.x1) / VIEWBOX.width) * 100,
  height: ((sq.y2 - sq.y1) / VIEWBOX.height) * 100,
}));

export interface FibonacciMetricGridProps {
  /** Up to five children, largest slot first. */
  children?: ReactNode;
  /** Animate the outlines and fade children in (off under reduced motion). @default true */
  animated?: boolean;
  /** @default 0 */
  delay?: number;
  /** Outline colour. @default soft gold */
  borderColor?: string;
  /** Also draw the five small decorative rectangles. @default false */
  showAllTilingLines?: boolean;
  /** Accessible name for the group. @default "Fibonacci layout" */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function FibonacciMetricGrid({
  children,
  animated = true,
  delay = 0,
  borderColor = "rgba(212,175,55,0.30)",
  showAllTilingLines = false,
  label = "Fibonacci layout",
  className,
  style,
}: FibonacciMetricGridProps) {
  const uid = useId();
  const anim = useShouldAnimate(animated);
  const { delays } = useMemo(
    () => fibonacciStagger(METRIC_GRID_SLOTS.map(s => s.n), 0.9, { delay, overlap: 0.15 }),
    [delay],
  );
  const items = Children.toArray(children);

  return (
    <div className={className} style={{ ...FILL_STYLE, ...style }} role="group" aria-label={label}>
      <svg
        id={`gr-grid-${uid}`}
        viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      >
        {showAllTilingLines && FIBONACCI_TILING.slice(5).map((sq, i) => (
          <rect key={`tiling-${i}`} x={sq.x1} y={sq.y1} width={sq.x2 - sq.x1} height={sq.y2 - sq.y1}
            fill="none" stroke={withAlpha(borderColor, 0.08)} strokeWidth={0.3} />
        ))}
        {METRIC_GRID_SLOTS.map((_, i) => {
          const sq = FIBONACCI_TILING[i];
          return (
            <motion.rect
              key={`slot-border-${i}`} x={sq.x1} y={sq.y1} width={sq.x2 - sq.x1} height={sq.y2 - sq.y1}
              fill="none" stroke={borderColor} strokeWidth={0.55} pathLength={1}
              initial={anim ? { pathLength: 0, opacity: 0 } : false}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: anim ? 0.5 : 0, delay: anim ? delays[i] : 0, ease: FIBONACCI_EASING.bloom },
                opacity: { duration: anim ? 0.15 : 0, delay: anim ? delays[i] : 0 },
              }}
            />
          );
        })}
      </svg>

      {METRIC_GRID_SLOTS.map((slot, i) => {
        const child = items[i];
        if (!child) return null;
        return (
          <motion.div
            key={`slot-${i}`}
            style={{ position: "absolute", left: `${slot.left}%`, top: `${slot.top}%`, width: `${slot.width}%`, height: `${slot.height}%` }}
            initial={anim ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: anim ? 0.25 : 0, delay: anim ? delays[i] + 0.3 : 0 }}
          >
            {child}
          </motion.div>
        );
      })}
    </div>
  );
}
