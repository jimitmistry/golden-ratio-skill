/**
 * FibonacciScaleBar
 *
 * A ruler whose marks fall at Fibonacci multiples of a step (1, 2, 3, 5, 8, 13,
 * … × scaleStep). The spacing is fine near zero and stretches further out, the
 * way we judge distance: a value reads at a glance as "between 3 and 5 minutes".
 * Alternating golden bands mark each interval, the ruler fills up to the value,
 * and a pill shows the exact reading.
 *
 *   <FibonacciScaleBar value={450} unit="m" scaleStep={100} />
 *   <FibonacciScaleBar value={7} unit="min" scaleStep={1} maxN={6} label="Walk to the park" />
 */

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { GOLD, withAlpha } from "../core/color";
import { FIBONACCI_EASING } from "../core/math";
import { useShouldAnimate } from "./shared";

const FIB_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];

export interface FibonacciScaleBarProps {
  /** The reading, in the same unit as `scaleStep`. */
  value: number;
  /** Unit after numbers, e.g. "m", "min". @default "" */
  unit?: string;
  /** Number of distinct marks (1, 2, 3, 5, 8, …). @default 7 */
  maxN?: number;
  /** What one Fibonacci unit is worth: 100 → marks at 100, 200, 300, 500, 800, … @default 100 */
  scaleStep?: number;
  /** Optional title above the ruler. */
  label?: string;
  /** Format numbers. @default locale formatting */
  format?: (n: number) => string;
  /** @default gold */
  color?: string;
  /** Animate the fill and pill (off automatically under reduced motion). @default true */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** The distinct Fibonacci numbers 1, 2, 3, 5, … (first `count`). */
export function uniqueFibonacci(count: number): number[] {
  const out: number[] = [];
  for (const n of FIB_SEQUENCE) {
    if (out.length === 0 || out[out.length - 1] !== n) out.push(n);
    if (out.length >= count) break;
  }
  return out;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(e => setWidth(e[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function FibonacciScaleBar({
  value, unit = "", maxN = 7, scaleStep = 100, label, format = n => n.toLocaleString(),
  color = GOLD, animated = true, className, style,
}: FibonacciScaleBarProps) {
  const anim = useShouldAnimate(animated);
  const [trackRef, width] = useWidth<HTMLDivElement>();
  const marks = uniqueFibonacci(maxN).map(n => n * scaleStep);
  const max = marks[marks.length - 1];
  const pct = (v: number) => (Math.max(0, Math.min(v, max)) / max) * 100;
  const valuePct = pct(value);
  const text = (n: number) => `${format(n)}${unit ? ` ${unit}` : ""}`;

  // Marks crowd near zero: show a mark's label only if it clears the previous one.
  // The last mark is always labelled. Before the first measurement, label every mark.
  const labelled = new Set<number>();
  if (width > 0) {
    let lastRight = -Infinity;
    marks.forEach((m, i) => {
      const x = (pct(m) / 100) * width, half = (text(m).length * 6.4 + 10) / 2;
      if (x - half >= lastRight) { labelled.add(i); lastRight = x + half; }
    });
    const lastIdx = marks.length - 1;
    if (!labelled.has(lastIdx)) {
      const earlier = [...labelled].filter(i => i < lastIdx);
      if (earlier.length) labelled.delete(Math.max(...earlier));
      labelled.add(lastIdx);
    }
  } else marks.forEach((_, i) => labelled.add(i));

  const bounds = [0, ...marks];
  // Keep labels and the pill inside the ruler: anchor them inward near the ends.
  const anchor = (p: number): CSSProperties =>
    p > 92 ? { transform: "translateX(-100%)", alignItems: "flex-end" }
      : p < 6 ? { transform: "none", alignItems: "flex-start" }
        : { transform: "translateX(-50%)", alignItems: "center" };
  const move = anim
    ? { duration: 0.9, ease: FIBONACCI_EASING.bloom, delay: 0.15 }
    : { duration: 0 };

  return (
    <div
      className={className}
      style={{ width: "100%", fontVariantNumeric: "tabular-nums", ...style }}
      role="img"
      aria-label={`${label ? `${label}: ` : ""}${text(value)}, on a Fibonacci scale up to ${text(max)}`}
    >
      {label && <div style={{ fontSize: 12, letterSpacing: "0.04em", color: withAlpha(color, 0.75), marginBottom: 6 }}>{label}</div>}

      <div ref={trackRef} aria-hidden="true" style={{ position: "relative", height: 62 }}>
        {/* value pill */}
        <motion.div
          initial={anim ? { left: "0%", opacity: 0 } : false}
          animate={{ left: `${valuePct}%`, opacity: 1 }}
          transition={move}
          style={{ position: "absolute", top: 0, display: "flex", flexDirection: "column", ...anchor(valuePct) }}
        >
          <span style={{
            fontSize: 12, fontWeight: 600, lineHeight: 1, padding: "5px 8px", borderRadius: 999, whiteSpace: "nowrap",
            color: "#111", background: color,
          }}>
            {text(value)}
          </span>
          <span style={{ width: 1, height: 12, background: color }} />
        </motion.div>

        {/* track: alternating golden bands between consecutive marks */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 8, borderRadius: 4, overflow: "hidden" }}>
          {bounds.slice(1).map((m, i) => (
            <div key={m} style={{
              position: "absolute", top: 0, bottom: 0, left: `${pct(bounds[i])}%`, width: `${pct(m) - pct(bounds[i])}%`,
              background: withAlpha(color, i % 2 ? 0.2 : 0.11),
            }} />
          ))}
          <motion.div
            initial={anim ? { width: "0%" } : false}
            animate={{ width: `${valuePct}%` }}
            transition={move}
            style={{ position: "absolute", left: 0, top: 0, bottom: 0, background: withAlpha(color, 0.75) }}
          />
        </div>

        {/* marks and labels */}
        {marks.map((m, i) => (
          <div key={m} style={{ position: "absolute", left: `${pct(m)}%`, top: 30, display: "flex", flexDirection: "column", ...anchor(pct(m)) }}>
            <span style={{ width: 1, height: i === marks.length - 1 ? 16 : 12, background: withAlpha(color, i === marks.length - 1 ? 0.7 : 0.45) }} />
            {labelled.has(i) && (
              <span style={{ marginTop: 3, fontSize: 11, lineHeight: 1, whiteSpace: "nowrap", color: withAlpha(color, i === marks.length - 1 ? 0.85 : 0.6) }}>
                {text(m)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
