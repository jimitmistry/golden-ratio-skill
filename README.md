# golden-ratio-ui

### Science is art, and art is science.

The same proportion shapes a nautilus shell, the seeds of a sunflower and the frame of a great photograph. **golden-ratio-ui** turns it into components for React:

- a golden spiral that composes your images;
- scores that grow like a shell;
- loaders that bloom like a sunflower;
- layouts cut on φ.

Every curve is computed from the Fibonacci tiling and the golden angle, and every motion is timed on Fibonacci numbers. The result is meant to be precise and beautiful at once.

```bash
npm install golden-ratio-ui motion react
```

## Highlights

- **Composition you can trust.** The spiral is built from a true Fibonacci tiling for any frame: portrait, square or panorama. Its eye can be placed in any corner.
- **Readable data.** Scores, confidence and progress share one spiral gauge, with a large number set in the biggest golden square.
- **Nature as a loading state.** The loader is a phyllotaxis head: seeds turned by the golden angle, with a wave of light running through the Fibonacci arms.
- **Gold by default, any colour you like.** Every component accepts any CSS colour.
- **Drop-in.** No CSS framework is required, and every component takes `className` and `style`. When a user asks for reduced motion, components show their final state instead of animating.
- **Beyond React.** `golden-ratio-ui/core` gives you the geometry, the golden angle, Fibonacci timing and static SVG export.

## Components

| Component | What it does |
|---|---|
| `FibonacciSpiral` | The golden spiral as an animated composition overlay. Arcs on the Fibonacci tiling draw from the outer sweep in to the eye |
| `GoldenRatioOverlay` | Static φ-division guide lines |
| `FibonacciScoreArc` | A score that reveals the spiral from its innermost curl outward: higher scores take up more of the frame |
| `FibonacciConfidenceRing` | A score plus how certain it is, shown by how solid the rest of the spiral looks |
| `FibonacciProgressArc` | Live progress; the drawn line is proportional to the work done |
| `FibonacciLoader` | A sunflower of seeds at the golden angle that ripples while loading and resolves into a result |
| `FibonacciScaleBar` | A ruler marked at Fibonacci multiples: fine near zero, long reach further out |
| `FibonacciMetricGrid` | Places up to five children in the five largest golden rectangles |
| `useFibonacciLayout` | Pixel positions of those rectangles for any container |

## Usage

### The spiral on a photograph

```tsx
import { FibonacciSpiral } from "golden-ratio-ui";

<div style={{ position: "relative", width: "100%", aspectRatio: "3 / 2" }}>
  <img src="/photo.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
  <FibonacciSpiral aspectRatio={1.5} flipX showTilingSquares />
</div>
```

### A score, a confidence, a progress

```tsx
<div style={{ width: 280, height: 175 }}>
  <FibonacciScoreArc score={8.4} label="Composition" />
</div>

<div style={{ width: 280, height: 175 }}>
  <FibonacciConfidenceRing score={7.4} confidence={0.35} confidenceLabel="Estimated" />
</div>

<div style={{ width: 280, height: 175 }}>
  <FibonacciProgressArc progress={0.62} label="Rendering" />
</div>
```

### Loading, then the result

```tsx
<FibonacciLoader size={120} loaded={!!result} score={result?.score} />
```

### A ruler in Fibonacci steps

```tsx
<FibonacciScaleBar value={450} unit="m" scaleStep={100} label="Walk to the station" />
```

### A dashboard cut on φ

```tsx
<div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
  <FibonacciMetricGrid>
    <Revenue /><ActiveUsers /><Retention /><Nps /><Uptime />
  </FibonacciMetricGrid>
</div>
```

### Without React

```ts
import { spiralSvg, fibonacciTiling, phyllotaxis, goldenSplit } from "golden-ratio-ui/core";

const svg = spiralSvg({ width: 1200, height: 630, flipX: true });   // standalone SVG string
const tiling = fibonacciTiling(1200, 630);                           // squares, arcs, eye, φ lines
const seeds = phyllotaxis(377, { radius: 100 });                     // a sunflower head
const { major, minor } = goldenSplit(960);                           // ≈ 593 and 367
```

## The science

- **The golden ratio:** φ = (1 + √5) / 2 ≈ 1.618. A line cut so the whole is to the longer part as the longer part is to the shorter.
- **The spiral:** quarter-circle arcs inscribed in a Fibonacci rectangle, F(n+1) × F(n), filled with squares of sides 1, 1, 2, 3, 5, 8, …. `fit: "stretch"` aligns the tiling with the edges of any frame; `fit: "contain"` keeps exact squares and circles.
- **The golden angle:** 360° × (1 − 1/φ) ≈ 137.508°. Seeds turned by this angle fill a disc with no gaps (Vogel, 1979). Change it by a fraction of a degree and the seeds fall into rays. The gallery shows the difference.
- **The timing:**
  - `fibonacciStagger` shares a duration across elements in proportion to n^0.6, so large arcs draw slowly and fine details quickly.
  - `fibonacciSpring` uses stiffness 233 and damping 34, both Fibonacci numbers, and settles without a bounce.

## Agent Skill

`skill/golden-ratio-ui/SKILL.md` teaches coding agents when and how to use this package: which component fits which job, the rules that keep it looking right, and copy-paste recipes. It ships with the npm package. To use it with Claude Code, copy the folder into `~/.claude/skills/` or a project's `.claude/skills/`.

## Gallery

```bash
npm install
npm run dev
```

The gallery covers:
- the spiral on a photo (load your own);
- portrait, square and panorama frames;
- scores, progress and loading;
- Fibonacci rulers and a φ dashboard;
- an editorial page set on Fibonacci type sizes;
- the golden-angle experiment;
- SVG exports.

## Development

```bash
npm test            # geometry and rendering tests
npm run typecheck
npm run build       # ESM and type declarations in dist/
```

## License

MIT © Jimit Mistry
