/**
 * FibonacciLoader
 *
 * A sunflower head as a loading state. 89 seeds are placed by phyllotaxis
 * (each turned by the golden angle, ≈ 137.5°). While loading, a wave of light
 * ripples outward through them and the Fibonacci spiral arms show and fade.
 * When `loaded` turns true the seeds settle, a ring draws to the score and the
 * number appears in the centre.
 *
 *   <FibonacciLoader />
 *   <FibonacciLoader loaded score={8.4} />
 */

import { useMemo } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GOLD, withAlpha } from "../core/color";
import { FIBONACCI_EASING } from "../core/math";
import { phyllotaxis } from "../core/nature";
import { useShouldAnimate } from "./shared";

export interface FibonacciLoaderProps {
  /** Diameter in px. @default 96 */
  size?: number;
  /** false: seeds ripple while loading. true: they settle and the result shows. @default false */
  loaded?: boolean;
  /** Result shown when loaded (ring filled to score / maxScore). Omit for a full ring. */
  score?: number;
  /** @default 10 */
  maxScore?: number;
  /** @default 1 */
  decimals?: number;
  /** Number of seeds; Fibonacci numbers look best. @default 89 */
  seeds?: number;
  /** Seed and ring colour. @default gold */
  color?: string;
  /** Seconds for one ripple from centre to edge. @default 1.6 */
  period?: number;
  /** Accessible text while loading. @default "Loading" */
  loadingLabel?: string;
  /** Animate (off automatically under reduced motion). @default true */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function FibonacciLoader({
  size = 96, loaded = false, score, maxScore = 10, decimals = 1, seeds = 89, color = GOLD,
  period = 1.6, loadingLabel = "Loading", animated = true, className, style,
}: FibonacciLoaderProps) {
  const anim = useShouldAnimate(animated);
  const points = useMemo(() => phyllotaxis(seeds, { radius: 38 }), [seeds]);
  // Mean distance between neighbouring seeds; seed size follows it so any count stays crisp.
  const spacing = 38 * Math.sqrt(Math.PI / seeds);
  const fraction = score !== undefined ? Math.max(0, Math.min(1, score / maxScore)) : 1;
  const R = 46;

  return (
    <div
      className={className}
      style={{ position: "relative", display: "inline-block", width: size, height: size, ...style }}
      role="status"
      aria-label={loaded ? (score !== undefined ? `Result: ${score.toFixed(decimals)} out of ${maxScore}` : "Loaded") : loadingLabel}
    >
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ display: "block", overflow: "visible" }} aria-hidden="true">

        <motion.g
          animate={anim && !loaded ? { rotate: 360 } : { rotate: 0 }}
          transition={anim && !loaded ? { duration: 21, repeat: Infinity, ease: "linear" } : { duration: anim ? 0.8 : 0, ease: FIBONACCI_EASING.bloom }}
        >
          {points.map(p => {
            const r = spacing * (0.2 + 0.2 * p.t);
            return (
              <motion.circle
                key={p.i} cx={p.x} cy={p.y} r={r} fill={color}
                initial={false}
                animate={loaded ? { opacity: 0.16, scale: 0.8 } : anim ? { opacity: [0.3, 1, 0.3] } : { opacity: 0.6 }}
                transition={loaded || !anim
                  ? { duration: anim ? 0.6 : 0, delay: anim ? p.t * 0.3 : 0 }
                  : { duration: period, repeat: Infinity, ease: "easeInOut", delay: p.t * period }}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              />
            );
          })}
        </motion.g>

        <circle r={R} fill="none" stroke={withAlpha(color, 0.12)} strokeWidth={1.6} />
        <AnimatePresence>
          {loaded && (
            <motion.circle
              key="ring" r={R} fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" transform="rotate(-90)"
              initial={anim ? { pathLength: 0, opacity: 0 } : false}
              animate={{ pathLength: fraction, opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: anim ? 0.3 : 0 } }}
              transition={{ pathLength: { duration: anim ? 1 : 0, ease: FIBONACCI_EASING.decisiveStroke }, opacity: { duration: anim ? 0.25 : 0 } }}
            />
          )}
        </AnimatePresence>
      </svg>

      <AnimatePresence>
        {loaded && score !== undefined && (
          <motion.div
            key="value"
            aria-hidden="true"
            initial={anim ? { opacity: 0, scale: 0.9 } : false}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: anim ? 0.5 : 0, delay: anim ? 0.35 : 0, ease: FIBONACCI_EASING.bloom }}
            style={{
              position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: size * 0.27, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums",
              color, pointerEvents: "none",
            }}
          >
            {score.toFixed(decimals)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
