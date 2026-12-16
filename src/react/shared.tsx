import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Whether to animate. Respects the user's "reduce motion" system setting: when it is on,
 * components render their final frame immediately and skip looping pulses.
 */
export function useShouldAnimate(animated = true): boolean {
  const reduce = useReducedMotion();
  return animated && !reduce;
}

/** Soft glow used on strokes across the library. */
export function GlowFilter({ id, deviation, inset = 40 }: { id: string; deviation: number; inset?: number }) {
  return (
    <filter id={id} x={`-${inset}%`} y={`-${inset}%`} width={`${100 + 2 * inset}%`} height={`${100 + 2 * inset}%`}>
      <feGaussianBlur in="SourceGraphic" stdDeviation={deviation} result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

/** Styles for an overlay that fills its positioned parent and ignores pointer events. */
export const OVERLAY_STYLE: CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  pointerEvents: "none",
};

/** Styles for a wrapper that fills its parent and anchors absolutely positioned children. */
export const FILL_STYLE: CSSProperties = { position: "relative", width: "100%", height: "100%" };

export const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

/** Label placed at a point given in percent of its wrapper, centred on that point. */
export const centeredAt = (xPct: number, yPct: number): CSSProperties => ({
  position: "absolute",
  left: `${xPct}%`,
  top: `${yPct}%`,
  transform: "translate(-50%, -50%)",
  pointerEvents: "none",
});
