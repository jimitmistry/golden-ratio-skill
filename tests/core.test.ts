import {
  FIBONACCI_ARC_PATHS,
  FIBONACCI_TILING,
  GOLDEN_ANGLE,
  PHI,
  SPIRAL_EYE,
  fibonacciNumbers,
  fibonacciStagger,
  fibonacciTiling,
  goldenSplit,
  phyllotaxis,
  spiralSvg,
  withAlpha,
} from "../src/core";

const close = (a: number, b: number, tol = 0.012) => Math.abs(a - b) <= tol;

describe("fibonacciTiling", () => {
  it("reproduces the library's 160×100 constants (contain fit)", () => {
    const t = fibonacciTiling(160, 100);
    expect(t.squares).toHaveLength(10);
    t.squares.forEach((q, i) => {
      const ref = FIBONACCI_TILING[i];
      expect(q.n).toBe(ref.n);
      expect(close(q.x, ref.x1)).toBe(true);
      expect(close(q.y, ref.y1)).toBe(true);
      expect(close(q.x + q.width, ref.x2)).toBe(true);
      expect(close(q.y + q.height, ref.y2)).toBe(true);
      expect(close(q.arc.x1, FIBONACCI_ARC_PATHS[i].tipX)).toBe(true);
      expect(close(q.arc.y1, FIBONACCI_ARC_PATHS[i].tipY)).toBe(true);
    });
    expect(close(t.eye.x, SPIRAL_EYE.x)).toBe(true);
    expect(close(t.eye.y, SPIRAL_EYE.y)).toBe(true);
  });

  it("squares tile the Fibonacci rectangle exactly (sum of F(i)² = F(n)·F(n+1))", () => {
    for (const levels of [4, 7, 10, 15]) {
      const t = fibonacciTiling(1000, 618, { levels });
      const area = t.squares.reduce((a, q) => a + q.width * q.height, 0);
      expect(Math.abs(area - t.frame.width * t.frame.height) / area).toBeLessThan(1e-9);
    }
  });

  it("arcs join end to end and every square is a square under contain", () => {
    for (const [w, h] of [[160, 100], [1200, 800], [600, 900], [500, 500]]) {
      const t = fibonacciTiling(w, h);
      t.squares.forEach((q, i) => {
        expect(Math.abs(q.width - q.height)).toBeLessThan(1e-9);
        if (i > 0) {
          const prev = t.squares[i - 1].arc;
          expect(Math.hypot(prev.x1 - q.arc.x0, prev.y1 - q.arc.y0)).toBeLessThan(1e-9);
        }
      });
    }
  });

  it("stretch fills any frame; flips mirror the eye; portrait transposes", () => {
    const s = fibonacciTiling(1000, 400, { fit: "stretch" });
    expect(s.frame.x).toBeCloseTo(0, 9); expect(s.frame.y).toBeCloseTo(0, 9);
    expect(s.frame.width).toBeCloseTo(1000, 9); expect(s.frame.height).toBeCloseTo(400, 9);
    const base = fibonacciTiling(1600, 1000, { fit: "stretch" });
    const fx = fibonacciTiling(1600, 1000, { fit: "stretch", flipX: true });
    const fy = fibonacciTiling(1600, 1000, { fit: "stretch", flipY: true });
    expect(close(fx.eye.x, 1600 - base.eye.x, 1e-6)).toBe(true);
    expect(close(fy.eye.y, 1000 - base.eye.y, 1e-6)).toBe(true);
    expect(fx.squares[0].arc.sweep).toBe(1 - base.squares[0].arc.sweep);
    const p = fibonacciTiling(1000, 1600, { fit: "stretch" });
    expect(close(p.eye.x, base.eye.y, 1e-6)).toBe(true);
    expect(close(p.eye.y, base.eye.x, 1e-6)).toBe(true);
  });

  it("reports the interior φ-division lines", () => {
    const t = fibonacciTiling(160, 100);
    expect(t.divisions.vertical.map(v => +v.toFixed(2))).toEqual([98.88]);
    expect(t.divisions.horizontal.map(v => +v.toFixed(2))).toEqual([61.69]);
  });

  it("rejects bad input", () => {
    expect(() => fibonacciTiling(0, 10)).toThrow(RangeError);
    expect(() => fibonacciTiling(10, 10, { levels: 1 })).toThrow(RangeError);
  });
});

describe("phyllotaxis", () => {
  it("turns each seed by the golden angle (≈ 137.508°) and fills the disc by √i", () => {
    expect(GOLDEN_ANGLE * 180 / Math.PI).toBeCloseTo(137.5078, 3);
    const pts = phyllotaxis(89, { radius: 10 });
    expect(pts).toHaveLength(89);
    expect(pts[0].t).toBe(0);
    expect(pts[88].t).toBeCloseTo(1, 12);
    expect(Math.hypot(pts[88].x, pts[88].y)).toBeCloseTo(10, 9);
    expect(pts[2].angle - pts[1].angle).toBeCloseTo(GOLDEN_ANGLE, 12);
    expect(pts[22].t).toBeCloseTo(Math.sqrt(22 / 88), 12);
  });

  it("rejects bad input", () => {
    expect(() => phyllotaxis(0)).toThrow(RangeError);
  });
});

describe("timing and layout helpers", () => {
  it("fibonacciStagger spends exactly the budget and orders delays", () => {
    const { durs, delays } = fibonacciStagger([55, 34, 21, 13, 8], 2, { delay: 0.5 });
    expect(close(durs.reduce((a, b) => a + b, 0), 2, 1e-9)).toBe(true);
    expect(delays[0]).toBe(0.5);
    delays.slice(1).forEach((d, i) => expect(d).toBeGreaterThan(delays[i]));
  });

  it("goldenSplit gives major/minor = φ", () => {
    const { major, minor } = goldenSplit(800);
    expect(close(major / minor, PHI, 1e-9)).toBe(true);
    expect(close(major + minor, 800, 1e-9)).toBe(true);
  });

  it("fibonacciNumbers", () => {
    expect(fibonacciNumbers(10)).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
  });
});

describe("colour and SVG export", () => {
  it("withAlpha rewrites rgba, rgb and hex exactly and falls back to color-mix", () => {
    expect(withAlpha("rgba(212,175,55,0.88)", 0.08)).toBe("rgba(212,175,55,0.08)");
    expect(withAlpha("rgb(10, 20, 30)", 0.5)).toBe("rgba(10,20,30,0.5)");
    expect(withAlpha("#d4af37", 0.25)).toBe("rgba(212,175,55,0.25)");
    expect(withAlpha("currentColor", 0.4)).toBe("color-mix(in srgb, currentColor 40%, transparent)");
  });

  it("spiralSvg returns a standalone SVG with one path per arc", () => {
    const svg = spiralSvg({ width: 1200, height: 800 });
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg.match(/<path /g)).toHaveLength(10);
    expect(svg).toContain("rgba(212,175,55,0.88)");
    const flipped = spiralSvg({ width: 800, height: 500, flipX: true, levels: 8, showGuideLines: false });
    expect(flipped.match(/<path /g)).toHaveLength(8);
    expect(flipped).not.toContain("<line");
  });
});
