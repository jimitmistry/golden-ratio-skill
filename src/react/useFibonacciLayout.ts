/**
 * useFibonacciLayout
 *
 * A ResizeObserver hook that converts the FibonacciMetricGrid's percentage
 * slot positions into pixel-precise coordinates relative to a given container.
 *
 * PRIMARY USE CASE
 * ────────────────
 * Co-register absolute elements (e.g. a FibonacciSpiral, a tooltip, a
 * FibonacciScoreArc overlay) with specific cells of a FibonacciMetricGrid —
 * without requiring those elements to live inside the grid's DOM tree.
 *
 *   const containerRef = useRef<HTMLDivElement>(null);
 *   const { slots, ready } = useFibonacciLayout(containerRef);
 *
 *   // slots[0] is the n=55 (largest) slot, in pixels:
 *   // { n: 55, x: 0, y: ..., width: ..., height: ... }
 *   //
 *   // Position an overlay exactly over slot 2 (n=21):
 *   <FibonacciSpiral
 *     style={{
 *       position: "absolute",
 *       left:   slots[2]?.x,
 *       top:    slots[2]?.y,
 *       width:  slots[2]?.width,
 *       height: slots[2]?.height,
 *     }}
 *   />
 *
 * NOTES
 * ─────
 * • `ready` is false until the first ResizeObserver measurement completes.
 *   Defer rendering co-registered elements until `ready` is true.
 * • The hook re-fires on every size change, keeping pixel coordinates live
 *   through responsive breakpoints.
 * • The slot geometry is derived from the same FIBONACCI_TILING constants
 *   that FibonacciMetricGrid uses, so pixel positions are always in sync.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import type { RefObject } from "react";
import { FIBONACCI_TILING, VIEWBOX } from "../core/math";

/** Pixel-space representation of a single Fibonacci layout slot. */
export interface FibonacciSlot {
  /** Fibonacci sequence value driving this slot's size (55, 34, 21, 13, 8). */
  n:      number;
  /** Left edge in pixels relative to the container. */
  x:      number;
  /** Top edge in pixels relative to the container. */
  y:      number;
  /** Width in pixels. */
  width:  number;
  /** Height in pixels. */
  height: number;
}

/** Percentage-space slot geometry (same as FibonacciMetricGrid's slots). */
const SLOT_PERCENTS = FIBONACCI_TILING.slice(0, 5).map(sq => ({
  n:      sq.n,
  left:   (sq.x1 / VIEWBOX.width)  * 100,
  top:    (sq.y1 / VIEWBOX.height) * 100,
  width:  ((sq.x2 - sq.x1) / VIEWBOX.width)  * 100,
  height: ((sq.y2 - sq.y1) / VIEWBOX.height) * 100,
}));

function computeSlots(containerWidth: number, containerHeight: number): FibonacciSlot[] {
  return SLOT_PERCENTS.map(s => ({
    n:      s.n,
    x:      (s.left   / 100) * containerWidth,
    y:      (s.top    / 100) * containerHeight,
    width:  (s.width  / 100) * containerWidth,
    height: (s.height / 100) * containerHeight,
  }));
}

export interface UseFibonacciLayoutResult {
  /**
   * Pixel-precise slot positions.
   * Index 0 = n=55 (largest), index 4 = n=8 (smallest).
   * Empty array until `ready` is true.
   */
  slots: FibonacciSlot[];
  /**
   * True once the first ResizeObserver measurement has fired.
   * Use this to defer rendering of co-registered elements.
   */
  ready: boolean;
}

/**
 * @param containerRef  A ref to the same DOM element that FibonacciMetricGrid
 *                      fills, or any container of the same dimensions.
 */
export function useFibonacciLayout(
  containerRef: RefObject<HTMLElement | null>,
): UseFibonacciLayoutResult {
  const [state, setState] = useState<UseFibonacciLayoutResult>({ slots: [], ready: false });
  const observerRef = useRef<ResizeObserver | null>(null);

  const measure = useCallback((entry: ResizeObserverEntry) => {
    const { width, height } = entry.contentRect;
    if (width > 0 && height > 0) {
      setState({ slots: computeSlots(width, height), ready: true });
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Trigger an initial measurement via getBoundingClientRect, then hand
    // off to ResizeObserver for continuous updates.
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setState({ slots: computeSlots(rect.width, rect.height), ready: true });
    }

    observerRef.current = new ResizeObserver(entries => {
      if (entries[0]) measure(entries[0]);
    });
    observerRef.current.observe(el);

    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, [containerRef, measure]);

  return state;
}
