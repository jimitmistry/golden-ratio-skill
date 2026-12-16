/**
 * Internal: the shared spiral gauge behind FibonacciScoreArc, FibonacciConfidenceRing
 * and FibonacciProgressArc.
 *
 * A 0–1 value reveals the ten Fibonacci arcs from the inside out (0.75 = seven
 * and a half arcs). A large number sits in the biggest golden square with a
 * caption beneath it. The gauge keeps its 16:10 golden frame and centres
 * itself in whatever box it is given; text scales with the gauge.
 */

import { useEffect, useId, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { animate, motion } from "motion/react";
import { withAlpha } from "../core/color";
import {
  FIBONACCI_ARC_PATHS_REVERSED,
  FIBONACCI_EASING,
  REVERSED_STROKE_WEIGHTS,
  SPIRAL_EYE,
  VIEWBOX,
  fibonacciStagger,
} from "../core/math";
import { GlowFilter, useShouldAnimate } from "./shared";

export interface SpiralGaugeProps {
  value: number;                 // 0–1
  color: string;
  strokeWidth: number;           // viewBox units (the gauge is 160 wide), before per-arc weighting
  trackOpacity: number;
  headline: (shown: number) => ReactNode;
  caption?: ReactNode;
  countTo: number;               // number the headline counts up to
  pulse: boolean;                // eye pulses (complete / final)
  live: boolean;                 // re-animate quickly on value changes (progress)
  /** "arcs": each arc is a tenth, so high values take far more space (scores).
   *  "length": the drawn line is proportional to the value (progress). */
  mapping: "arcs" | "length";
  animated: boolean;
  delay: number;
  duration: number;
  ariaProps: Record<string, string | number | undefined>;
  className?: string;
  style?: CSSProperties;
}

function useCountUp(target: number, run: boolean, duration: number, delay: number) {
  const [shown, setShown] = useState(run ? 0 : target);
  useEffect(() => {
    if (!run) { setShown(target); return; }
    const controls = animate(shown, target, { duration, delay, ease: FIBONACCI_EASING.bloom, onUpdate: setShown });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, run, duration, delay]);
  return shown;
}

export function SpiralGauge({
  value, color, strokeWidth, trackOpacity, headline, caption, countTo, pulse, live, mapping,
  animated, delay, duration, ariaProps, className, style,
}: SpiralGaugeProps) {
  const uid = useId();
  const glowId = `gr-gauge-glow-${uid}`;
  const anim = useShouldAnimate(animated);

  const v = Math.max(0, Math.min(1, value));
  // Arc i gets fill[i] in [0, 1]. Arc lengths are proportional to their Fibonacci number n.
  const fill = useMemo(() => {
    const ns = FIBONACCI_ARC_PATHS_REVERSED.map(a => a.n);
    if (mapping === "arcs") {
      const scaled = v * ns.length;
      return ns.map((_, i) => Math.max(0, Math.min(1, scaled - i)));
    }
    let remaining = v * ns.reduce((a, b) => a + b, 0);
    return ns.map(n => { const f = Math.max(0, Math.min(1, remaining / n)); remaining -= n; return f; });
  }, [v, mapping]);
  const full = fill.filter(f => f >= 1).length;

  const { durs, delays } = useMemo(
    () => fibonacciStagger(FIBONACCI_ARC_PATHS_REVERSED.map(a => a.n), duration, { delay, overlap: 0.08 }),
    [duration, delay],
  );
  const shown = useCountUp(countTo, anim, live ? 0.45 : duration, live ? 0 : delay);
  const last = Math.max(0, Math.min(full, 9));
  const settleAt = live ? 0.5 : delays[last] + durs[last] + 0.1;

  return (
    <div
      className={className}
      style={{
        position: "relative", width: "100%", height: "100%", minHeight: 40, display: "flex",
        alignItems: "center", justifyContent: "center", containerType: "size", ...style,
      }}
      {...ariaProps}
    >
      <div style={{ position: "relative", width: "min(100cqw, 160cqh)", aspectRatio: "16 / 10", containerType: "inline-size" }}>
        <svg viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`} preserveAspectRatio="xMidYMid meet"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }} aria-hidden="true">
          <defs><GlowFilter id={glowId} deviation={0.7} inset={25} /></defs>

          {FIBONACCI_ARC_PATHS_REVERSED.map((arc, i) => (
            <path key={`track-${i}`} d={arc.d} fill="none" stroke={withAlpha(color, trackOpacity)}
              strokeWidth={strokeWidth * REVERSED_STROKE_WEIGHTS[i]} strokeLinecap="round" />
          ))}

          {FIBONACCI_ARC_PATHS_REVERSED.map((arc, i) => {
            const target = fill[i];
            if (target <= 0.001) return null;
            return (
              <motion.path key={`arc-${i}`} d={arc.d} fill="none" stroke={color}
                strokeWidth={strokeWidth * REVERSED_STROKE_WEIGHTS[i]} strokeLinecap={target < 1 ? "butt" : "round"}
                filter={`url(#${glowId})`}
                initial={anim ? { pathLength: 0 } : false}
                animate={{ pathLength: target }}
                transition={live
                  ? { duration: anim ? 0.45 : 0, ease: FIBONACCI_EASING.organicJoint }
                  : { duration: anim ? durs[i] : 0, delay: anim ? delays[i] : 0,
                      ease: i === 0 ? FIBONACCI_EASING.decisiveStroke : FIBONACCI_EASING.organicJoint }} />
            );
          })}

          {pulse && anim ? (
            <motion.circle cx={SPIRAL_EYE.x} cy={SPIRAL_EYE.y} r={1.5} fill={color} filter={`url(#${glowId})`}
              initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.5, 1], r: [1.5, 2.3, 1.5] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: settleAt }} />
          ) : (
            <circle cx={SPIRAL_EYE.x} cy={SPIRAL_EYE.y} r={1.5} fill={color} opacity={v > 0 ? 1 : 0.4} />
          )}
        </svg>

        <div aria-hidden="true" style={{
          position: "absolute", left: 0, top: 0, width: `${(98.88 / 160) * 100}%`, height: "100%",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          gap: "1.4cqw", pointerEvents: "none", textAlign: "center",
        }}>
          <span style={{
            fontSize: "clamp(14px, 16cqw, 96px)", fontWeight: 600, lineHeight: 1, letterSpacing: "-0.02em",
            fontVariantNumeric: "tabular-nums", color,
          }}>
            {headline(shown)}
          </span>
          {caption != null && (
            <span style={{
              fontSize: "clamp(9px, 3.6cqw, 18px)", lineHeight: 1.2, letterSpacing: "0.04em",
              color: withAlpha(color, 0.7), maxWidth: "90%",
            }}>
              {caption}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
