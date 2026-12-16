---
name: golden-ratio-ui
description: Build golden-ratio and Fibonacci visuals in React or plain SVG with the golden-ratio-ui package. Use when a user wants a golden spiral or composition overlay on an image, a score, confidence or progress indicator shaped by the Fibonacci spiral, a sunflower (phyllotaxis) loader, a ruler in Fibonacci steps, a layout in golden rectangles, φ-based type sizes or timing, or a static golden-spiral SVG for share images, print or OG cards. Not for general charts, unrelated animation, or layouts that don't call for golden-ratio proportions.
---

# golden-ratio-ui

Science is art, and art is science. React components (built on Motion) and a framework-free core for golden-ratio and Fibonacci design. Gold is the default colour; any CSS colour works.

## Install

```bash
npm install golden-ratio-ui motion react
```

```tsx
import { FibonacciSpiral, FibonacciScoreArc, FibonacciLoader } from "golden-ratio-ui";
import { spiralSvg, fibonacciTiling, phyllotaxis, goldenSplit } from "golden-ratio-ui/core"; // no React
```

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
| SVG string, no React | `spiralSvg(...)` |
| Geometry for any frame | `fibonacciTiling(width, height, { fit, flipX, flipY, levels })` |
| Sunflower points | `phyllotaxis(count, { radius, angle })` |

## Rules

1. **Overlays fill a positioned parent.** `FibonacciSpiral` and `GoldenRatioOverlay` are absolutely positioned, so give their container `position: relative` and a size.
2. **Match the image.** Pass `aspectRatio={naturalWidth / naturalHeight}` and give the container the same aspect ratio so the spiral meets the frame edges.
3. **Put the eye on the subject** with `flipX` / `flipY`.
4. **Gauges need a box.** `FibonacciScoreArc`, `FibonacciConfidenceRing` and `FibonacciProgressArc` fill their parent and keep a 16:10 golden frame inside it. Give the parent a width and height (around 240 × 150 or larger reads best). Text scales with the gauge.
5. **Pick the right mapping.** Scores reveal one arc per tenth, so high scores take far more space. Progress is length-proportional, so 40% draws 40% of the line. Don't use a score arc for progress.
6. **Use a different colour for progress than for final scores** (e.g. `PRESETS.emerald` for progress, gold for results), so "in progress" never reads as a verdict.
7. **Reduced motion is automatic.** Components render their final state when the user prefers reduced motion. `animated={false}` forces a static render.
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
import { goldenSplit, PHI_SIZES, fibonacciSpring } from "golden-ratio-ui/core";
const { major, minor } = goldenSplit(960);   // ≈ 593 / 367: column widths
// PHI_SIZES = { xs: 8, sm: 13, md: 21, lg: 34, xl: 55, "2xl": 89 } for spacing and type
// <motion.div transition={fibonacciSpring} />
```
