---
name: golden-ratio-skill
description: Golden-ratio and Fibonacci design for web projects. Brings in ready-made React components (golden spiral composition overlay, spiral score / confidence / progress gauges, a sunflower phyllotaxis loader, a Fibonacci-step ruler, a golden-rectangle layout grid) and a framework-free geometry core (Fibonacci tiling for any frame, golden angle, phyllotaxis, φ splits, Fibonacci timing, static SVG export). Use when a user wants a golden spiral or composition guide on an image, golden-ratio layouts or type scales, Fibonacci-shaped indicators or loaders, or a golden-spiral SVG for print, share or OG images. Not for general charts, unrelated animation, or layouts that don't call for golden-ratio proportions.
---

# golden-ratio-skill

Science is art, and art is science. This skill carries its own source code: copy the parts a project needs into it. There is no npm package to install.

## Files in this skill

```
src/core/      framework-free TypeScript: tiling, phyllotaxis, φ maths, Fibonacci timing, SVG export, colours
src/react/     React components (need react >= 18 and motion >= 11)
src/index.ts   entry point re-exporting components and core
examples/      a gallery showing every component (reference for look and usage)
assets/        animated SVG examples of each component, used in the README
```

## Adding it to a project

1. **Pick a destination** that matches the project's conventions, e.g. `src/components/golden-ratio/` (or `components/golden-ratio/`).
2. **Copy the code:**
   - **React project:** copy `src/core/`, `src/react/` and `src/index.ts` into it.
   - **Geometry or SVG only:** copy just `src/core/`, which has no dependencies.
3. **Install the peer dependency** for React projects, with the project's package manager: `motion` (e.g. `npm install motion`). React must be 18 or newer.
4. **Import from the copied folder** using the project's path style:
   ```tsx
   import { FibonacciSpiral, FibonacciScoreArc } from "@/components/golden-ratio";
   import { spiralSvg, goldenSplit } from "@/components/golden-ratio/core";
   ```
5. **Keep the licence notice.** The code is MIT: keep the header comments, or add the copyright line from this skill's `LICENSE` to the project's third-party notices.

Copy only what is used when the user wants a small footprint. Each component imports only from `src/core/` and `src/react/shared.tsx` (plus `SpiralGauge.tsx` for the three gauges).

## Choosing a component

| Need | Use |
|---|---|
| Golden spiral over a photo or panel | `FibonacciSpiral` |
| Plain φ guide lines | `GoldenRatioOverlay` |
| A score (0 to max) | `FibonacciScoreArc` |
| A score plus its certainty | `FibonacciConfidenceRing` |
| Live progress of a task | `FibonacciProgressArc` |
| A loading state that ends in a result | `FibonacciLoader` (`loaded`, `score`) |
| A quantity on a Fibonacci-step ruler | `FibonacciScaleBar` |
| Up to five cards in golden rectangles | `FibonacciMetricGrid` |
| Pixel positions of those rectangles | `useFibonacciLayout(ref)` |
| SVG string, no React | `spiralSvg(...)` (core) |
| Geometry for any frame | `fibonacciTiling(width, height, { fit, flipX, flipY, levels })` (core) |
| Sunflower points | `phyllotaxis(count, { radius, angle })` (core) |
| Golden sizes | `goldenSplit(n)`, `PHI_SIZES` (core) |

## Rules

1. **Overlays fill a positioned parent.** `FibonacciSpiral` and `GoldenRatioOverlay` are absolutely positioned; give the container `position: relative` and a size.
2. **Match the image.** Pass `aspectRatio={naturalWidth / naturalHeight}` and give the container the same aspect ratio, so the spiral meets the frame edges.
3. **Put the eye on the subject** with `flipX` / `flipY`.
4. **Gauges need a box.** The score, confidence and progress components fill their parent and keep a 16:10 golden frame inside it. Around 240 × 150 or larger reads best. Text scales with the gauge.
5. **Pick the right mapping.** Scores reveal one arc per tenth, so high scores take far more space. Progress is length-proportional. Don't use a score arc for progress.
6. **Give progress a different colour from final scores** (e.g. `PRESETS.emerald` for progress, gold for results), so "in progress" never reads as a verdict.
7. **Reduced motion is automatic.** Components show their final state when the user prefers reduced motion; `animated={false}` forces it.
8. **No CSS framework needed.** Everything uses inline styles and accepts `className` and `style`.

## Recipes

### Spiral on a photo

```tsx
function PhotoWithSpiral({ src, ratio }: { src: string; ratio: number }) {
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: String(ratio) }}>
      <img src={src} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <FibonacciSpiral aspectRatio={ratio} showTilingSquares />
    </div>
  );
}
```

Put the subject on the eye: crop so it lands at about 72% across and 72% down (flip to move the eye to another corner), and line the horizon up with a φ line.

### Page layout on the spiral

Give each section a square in order of importance and put the call to action on the eye, where the reading path ends.

```tsx
import { fibonacciTiling } from "@/components/golden-ratio/core";

function GoldenPage({ width, height }: { width: number; height: number }) {
  const { squares, eye } = fibonacciTiling(width, height);
  const [hero, headline, details, price] = squares; // n = 55, 34, 21, 13
  const at = (q: { x: number; y: number; width: number; height: number }) =>
    ({ position: "absolute", left: q.x, top: q.y, width: q.width, height: q.height }) as const;
  return (
    <div style={{ position: "relative", width, height }}>
      <section style={at(hero)}>{/* product image */}</section>
      <section style={at(headline)}>{/* headline and pitch */}</section>
      <section style={at(details)}>{/* features */}</section>
      <section style={at(price)}>{/* price */}</section>
      <button style={{ position: "absolute", left: eye.x, top: eye.y, transform: "translate(-50%, -50%)" }}>Buy now</button>
    </div>
  );
}
```

### Score with confidence

```tsx
<div style={{ width: 280, height: 175 }}>
  <FibonacciConfidenceRing score={7.4} confidence={0.8} confidenceLabel="Measured" />
</div>
```

### Progress, then the result

```tsx
{done
  ? <FibonacciScoreArc score={result.score} label="Quality" />
  : <FibonacciProgressArc progress={pct / 100} label="Analyzing" color={PRESETS.emerald} />}
```

### Loader

```tsx
<FibonacciLoader size={120} loaded={!!result} score={result?.score} loadingLabel="Loading results" />
```

### Ruler

```tsx
<FibonacciScaleBar value={11} unit="min" scaleStep={1} maxN={8} label="Time to first draft" />
```

### Golden dashboard

```tsx
<div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
  <FibonacciMetricGrid>
    <MainMetric /><Metric /><Metric /><Metric /><Metric />
  </FibonacciMetricGrid>
</div>
```

### Static SVG (server, print, OG image)

```ts
const svg = spiralSvg({ width: 1200, height: 630, flipX: true, background: "#121110" });
```

### Golden proportions and timing

```ts
const { major, minor } = goldenSplit(960);   // ≈ 593 / 367: column widths
// PHI_SIZES = { xs: 8, sm: 13, md: 21, lg: 34, xl: 55, "2xl": 89 } for spacing and type
// <motion.div transition={fibonacciSpring} />
```

## Checking the result

When the project can run, open the page and check:
- the spiral meets the image edges;
- gauge numbers are readable;
- nothing overflows its box.

`assets/*.svg` (rendered from this skill's own geometry) and `examples/main.tsx` show the intended look of every component.
