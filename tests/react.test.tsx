import { renderToStaticMarkup } from "react-dom/server";
import {
  FibonacciConfidenceRing,
  FibonacciLoader,
  FibonacciMetricGrid,
  FibonacciProgressArc,
  FibonacciScaleBar,
  FibonacciScoreArc,
  FibonacciSpiral,
  GoldenRatioOverlay,
  uniqueFibonacci,
} from "../src";

const GOLD = "rgba(212,175,55,0.88)";
const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;
// Drawn (non-track) arcs carry the glow filter in the gauge.
const drawnArcs = (html: string) => count(html, /<path[^>]*filter="url\(#gr-gauge-glow/g);

describe("FibonacciSpiral", () => {
  it("defaults to a gold arc spiral that fills its container, with no CSS framework", () => {
    const html = renderToStaticMarkup(<FibonacciSpiral />);
    expect(count(html, /<path d="M [^"]+ A /g)).toBe(10);
    expect(html).toContain(`stroke="${GOLD}"`);
    expect(html).toContain("position:absolute");
    expect(html).toContain('viewBox="0 0 160 100"');
    expect(html).not.toMatch(/class="/);
  });

  it("follows the frame and draw mode", () => {
    const portrait = renderToStaticMarkup(<FibonacciSpiral aspectRatio={0.8} flipX levels={8} />);
    expect(portrait).toContain('viewBox="0 0 80 100"');
    expect(count(portrait, /<path d="M [^"]+ A /g)).toBe(8);
    const smooth = renderToStaticMarkup(<FibonacciSpiral drawMode="smooth" />);
    expect(count(smooth, /<path d="M [^"]+ A [^"]+ A /g)).toBe(1);
  });

  it("passes style and className through", () => {
    const html = renderToStaticMarkup(<FibonacciSpiral className="mine" style={{ opacity: 0.5 }} />);
    expect(html).toContain('class="mine"');
    expect(html).toContain("opacity:0.5");
  });
});

describe("spiral gauges", () => {
  it("score arcs reveal exactly the arcs the score asks for", () => {
    expect(drawnArcs(renderToStaticMarkup(<FibonacciScoreArc score={7} />))).toBe(7);
    expect(drawnArcs(renderToStaticMarkup(<FibonacciScoreArc score={7.5} />))).toBe(8);
    expect(drawnArcs(renderToStaticMarkup(<FibonacciScoreArc score={10} />))).toBe(10);
    expect(drawnArcs(renderToStaticMarkup(<FibonacciScoreArc score={0} />))).toBe(0);
  });

  it("score arc has an accessible label and a caption", () => {
    const html = renderToStaticMarkup(<FibonacciScoreArc score={8.4} label="Composition" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Composition: 8.4 out of 10"');
    expect(html).toContain(">Composition<");
  });

  it("confidence sets the track strength and the caption", () => {
    const strong = renderToStaticMarkup(<FibonacciConfidenceRing score={7} confidence={1} />);
    const weak = renderToStaticMarkup(<FibonacciConfidenceRing score={7} confidence={0.2} confidenceLabel="Estimated" />);
    expect(drawnArcs(strong)).toBe(7);
    expect(strong).toContain("rgba(212,175,55,0.28)");
    expect(weak).toContain("Estimated · 20%");
  });

  it("progress is a progressbar with the right value", () => {
    const html = renderToStaticMarkup(<FibonacciProgressArc progress={0.3} label="Rendering" />);
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="30"');
    // length-proportional: 30% of the line = arcs 1,1,2,3,5,8,13 in full plus part of 21
    expect(drawnArcs(html)).toBe(8);
  });
});

describe("loader, ruler, layout, overlay", () => {
  it("loader plants the requested number of seeds", () => {
    const html = renderToStaticMarkup(<FibonacciLoader seeds={55} />);
    expect(html).toContain('role="status"');
    expect(count(html, /<circle cx=/g)).toBe(55);
    const done = renderToStaticMarkup(<FibonacciLoader loaded score={8.4} />);
    expect(done).toContain("Result: 8.4 out of 10");
  });

  it("scale bar marks Fibonacci multiples and describes the reading", () => {
    expect(uniqueFibonacci(7)).toEqual([1, 2, 3, 5, 8, 13, 21]);
    const html = renderToStaticMarkup(<FibonacciScaleBar value={450} unit="m" scaleStep={100} label="Walk" />);
    expect(html).toContain('aria-label="Walk: 450 m, on a Fibonacci scale up to 2,100 m"');
    expect(html).toContain(">2,100 m<");
  });

  it("metric grid places children and overlay stays decorative", () => {
    const grid = renderToStaticMarkup(<FibonacciMetricGrid><div>A</div><div>B</div></FibonacciMetricGrid>);
    expect(grid).toContain('role="group"');
    expect(count(grid, /<div style="position:absolute;left:/g)).toBe(2);
    expect(renderToStaticMarkup(<GoldenRatioOverlay />)).toContain('aria-hidden="true"');
  });
});
