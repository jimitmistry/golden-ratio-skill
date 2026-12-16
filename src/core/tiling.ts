/**
 * golden-ratio-ui/core/tiling
 *
 * Fibonacci tiling and arc spiral for ANY frame size, orientation and corner.
 *
 * Construction: a Fibonacci rectangle F(L+1) × F(L) is filled with L squares,
 * placed in the repeating order left → top → right → bottom. Each square holds
 * one quarter-circle arc; joined end to end they form the classic arc spiral.
 * The rectangle is then mapped onto the target frame:
 *   - portrait frames use the transposed rectangle,
 *   - `fit: "contain"` scales uniformly and centres (exact squares and circles),
 *   - `fit: "stretch"` fills the frame (squares become rectangles and arcs
 *     become elliptical, which is how photo-editing composition guides behave),
 *   - `flipX` / `flipY` move the spiral's eye to any corner.
 *
 * With the defaults (L = 10, contain) on a 160 × 100 frame this reproduces the
 * library's FIBONACCI_TILING and FIBONACCI_ARC_PATHS constants.
 */

export type TilingFit = "contain" | "stretch";

export interface TilingOptions {
  /** Number of squares (and arcs). 2–24. @default 10 */
  levels?: number;
  /** How the Fibonacci rectangle maps onto the frame. @default "contain" */
  fit?: TilingFit;
  /** Mirror horizontally (eye moves to the other side). @default false */
  flipX?: boolean;
  /** Mirror vertically. @default false */
  flipY?: boolean;
}

export interface TilingArc {
  /** Start point. */
  x0: number; y0: number;
  /** End point (the "pen tip"). */
  x1: number; y1: number;
  /** Arc centre (a corner of its square). */
  cx: number; cy: number;
  /** Radii (equal under "contain"). */
  rx: number; ry: number;
  /** SVG sweep flag. */
  sweep: 0 | 1;
  /** Standalone path for this arc ("M … A …"). */
  d: string;
}

export interface TilingSquare {
  /** Fibonacci number of this square. */
  n: number;
  x: number; y: number; width: number; height: number;
  arc: TilingArc;
}

export interface Tiling {
  width: number;
  height: number;
  /** The area the Fibonacci rectangle occupies inside the frame. */
  frame: { x: number; y: number; width: number; height: number };
  /** Largest square first. */
  squares: TilingSquare[];
  /** Where the arcs converge. */
  eye: { x: number; y: number };
  /** The full spiral, outside-in. */
  path: string;
  /** The full spiral, inside-out. */
  reversedPath: string;
  /** Interior φ-division lines (the edges shared by the two largest squares). */
  divisions: { vertical: number[]; horizontal: number[] };
}

/** First `count` Fibonacci numbers: 1, 1, 2, 3, 5, … */
export function fibonacciNumbers(count: number): number[] {
  const out: number[] = [];
  let a = 1, b = 1;
  for (let i = 0; i < count; i++) {
    out.push(a);
    [a, b] = [b, a + b];
  }
  return out;
}

const fmt = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) ? "0" : String(r);
};

const arcD = (a: Omit<TilingArc, "d">) =>
  `M ${fmt(a.x0)} ${fmt(a.y0)} A ${fmt(a.rx)} ${fmt(a.ry)} 0 0 ${a.sweep} ${fmt(a.x1)} ${fmt(a.y1)}`;

export function fibonacciTiling(width: number, height: number, options: TilingOptions = {}): Tiling {
  const { levels = 10, fit = "contain", flipX = false, flipY = false } = options;
  if (!(width > 0 && height > 0)) throw new RangeError("width and height must be positive");
  if (!Number.isInteger(levels) || levels < 2 || levels > 24) throw new RangeError("levels must be an integer in 2–24");

  const fib = fibonacciNumbers(levels + 1);
  const W0 = fib[levels], H0 = fib[levels - 1];         // canonical landscape rectangle
  const transpose = height > width;                       // portrait frames use the transposed rectangle
  const cw = transpose ? H0 : W0, ch = transpose ? W0 : H0;

  let sx: number, sy: number, ox = 0, oy = 0;
  if (fit === "contain") {
    const k = Math.min(width / cw, height / ch);
    sx = sy = k;
    ox = (width - cw * k) / 2;
    oy = (height - ch * k) / 2;
  } else {
    sx = width / cw;
    sy = height / ch;
  }

  const map = (px: number, py: number): [number, number] => {
    const [ux, uy] = transpose ? [py, px] : [px, py];
    let x = ox + ux * sx, y = oy + uy * sy;
    if (flipX) x = width - x;
    if (flipY) y = height - y;
    return [x, y];
  };
  const reflections = Number(transpose) + Number(flipX) + Number(flipY);
  const sweep: 0 | 1 = reflections % 2 === 0 ? 1 : 0;

  // Canonical construction on the W0 × H0 rectangle.
  let r = { x: 0, y: 0, w: W0, h: H0 };
  let eyeCanon = { x: 0, y: 0 };
  const squares: TilingSquare[] = [];
  for (let i = 0; i < levels; i++) {
    if (i === levels - 2) eyeCanon = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    const dir = i % 4;
    let side: number, x: number, y: number;
    let s: [number, number], e: [number, number], c: [number, number];
    if (dir === 0) {         // left square: arc bottom-left → top-right, centre bottom-right
      side = r.h; x = r.x; y = r.y; r = { x: r.x + side, y: r.y, w: r.w - side, h: r.h };
      s = [x, y + side]; e = [x + side, y]; c = [x + side, y + side];
    } else if (dir === 1) {  // top square: top-left → bottom-right, centre bottom-left
      side = r.w; x = r.x; y = r.y; r = { x: r.x, y: r.y + side, w: r.w, h: r.h - side };
      s = [x, y]; e = [x + side, y + side]; c = [x, y + side];
    } else if (dir === 2) {  // right square: top-right → bottom-left, centre top-left
      side = r.h; x = r.x + r.w - side; y = r.y; r = { x: r.x, y: r.y, w: r.w - side, h: r.h };
      s = [x + side, y]; e = [x, y + side]; c = [x, y];
    } else {                 // bottom square: bottom-right → top-left, centre top-right
      side = r.w; x = r.x; y = r.y + r.h - side; r = { x: r.x, y: r.y, w: r.w, h: r.h - side };
      s = [x + side, y + side]; e = [x, y]; c = [x + side, y];
    }
    const [ax, ay] = map(x, y), [bx, by] = map(x + side, y + side);
    const [x0, y0] = map(...s), [x1, y1] = map(...e), [cx, cy] = map(...c);
    const arcBase = { x0, y0, x1, y1, cx, cy, rx: side * sx, ry: side * sy, sweep };
    squares.push({
      n: fib[levels - 1 - i],
      x: Math.min(ax, bx), y: Math.min(ay, by),
      width: Math.abs(bx - ax), height: Math.abs(by - ay),
      arc: { ...arcBase, d: arcD(arcBase) },
    });
  }

  const path = squares.map((q, i) =>
    (i === 0 ? `M ${fmt(q.arc.x0)} ${fmt(q.arc.y0)} ` : "") +
    `A ${fmt(q.arc.rx)} ${fmt(q.arc.ry)} 0 0 ${q.arc.sweep} ${fmt(q.arc.x1)} ${fmt(q.arc.y1)}`).join(" ");
  const rev = [...squares].reverse();
  const back: 0 | 1 = sweep === 1 ? 0 : 1;
  const reversedPath = rev.map((q, i) =>
    (i === 0 ? `M ${fmt(q.arc.x1)} ${fmt(q.arc.y1)} ` : "") +
    `A ${fmt(q.arc.rx)} ${fmt(q.arc.ry)} 0 0 ${back} ${fmt(q.arc.x0)} ${fmt(q.arc.y0)}`).join(" ");

  // Interior division lines: edges of the two largest squares that are not on the frame boundary.
  const [fx0, fy0] = map(0, 0), [fx1, fy1] = map(W0, H0);
  const frame = { x: Math.min(fx0, fx1), y: Math.min(fy0, fy1), width: Math.abs(fx1 - fx0), height: Math.abs(fy1 - fy0) };
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(width, height);
  const vertical: number[] = [], horizontal: number[] = [];
  for (const q of squares.slice(0, 2)) {
    for (const v of [q.x, q.x + q.width])
      if (!near(v, frame.x) && !near(v, frame.x + frame.width) && !vertical.some(u => near(u, v))) vertical.push(v);
    for (const h of [q.y, q.y + q.height])
      if (!near(h, frame.y) && !near(h, frame.y + frame.height) && !horizontal.some(u => near(u, h))) horizontal.push(h);
  }

  const [ex, ey] = map(eyeCanon.x, eyeCanon.y);
  return { width, height, frame, squares, eye: { x: ex, y: ey }, path, reversedPath, divisions: { vertical, horizontal } };
}
