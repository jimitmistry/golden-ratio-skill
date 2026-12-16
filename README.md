# golden-ratio-skill

### Science is art, and art is science.

The same proportion shapes a nautilus shell, the seeds of a sunflower and the frame of a great photograph. **golden-ratio-skill** is an Agent Skill that brings it into your projects:

- a golden spiral that composes your images;
- scores that grow like a shell;
- loaders that bloom like a sunflower;
- layouts cut on φ.

Every curve is computed from the Fibonacci tiling and the golden angle, and every motion is timed on Fibonacci numbers. The result is meant to be precise and beautiful at once.

## Install the skill

The skill is this repository. For Claude Code, clone it into your skills folder:

```bash
git clone https://github.com/jimitmistry/golden-ratio-skill ~/.claude/skills/golden-ratio
```

To add it to a single project only, clone it into that project's `.claude/skills/golden-ratio` instead. Any agent that reads `SKILL.md` skills can use the same folder.

Then ask for what you want, for example "add a golden spiral overlay to the hero photo" or "show this score as a Fibonacci gauge". The agent reads [`SKILL.md`](SKILL.md), copies the components it needs into your project and wires them in. There is no package to install from a registry. The only runtime dependency for the React components is [`motion`](https://motion.dev).

## Use it without an agent

Copy `src/` into your project, e.g. as `src/components/golden-ratio/`, install `motion`, and import from it:

```tsx
import { FibonacciSpiral, FibonacciScoreArc } from "@/components/golden-ratio";
import { spiralSvg, goldenSplit } from "@/components/golden-ratio/core";   // no React needed
```

## What's inside

| Component | What it does |
|---|---|
| `FibonacciSpiral` | The golden spiral as an animated composition overlay. Arcs on the Fibonacci tiling draw from the outer sweep in to the eye, for any frame and any corner |
| `GoldenRatioOverlay` | Static φ-division guide lines |
| `FibonacciScoreArc` | A score that reveals the spiral from its innermost curl outward: higher scores take up more of the frame |
| `FibonacciConfidenceRing` | A score plus how certain it is, shown by how solid the rest of the spiral looks |
| `FibonacciProgressArc` | Live progress; the drawn line is proportional to the work done |
| `FibonacciLoader` | A sunflower of seeds at the golden angle that ripples while loading and resolves into a result |
| `FibonacciScaleBar` | A ruler marked at Fibonacci multiples: fine near zero, long reach further out |
| `FibonacciMetricGrid` | Places up to five children in the five largest golden rectangles |
| `useFibonacciLayout` | Pixel positions of those rectangles for any container |

**`src/core`**, which works without React, adds:
- `fibonacciTiling` for any frame;
- `phyllotaxis` and `GOLDEN_ANGLE`;
- `goldenSplit` and `PHI_SIZES`;
- Fibonacci easing, stagger and spring;
- `spiralSvg` for standalone SVG export.

All components are:
- **Gold by default:** any CSS colour works.
- **Free of CSS frameworks:** inline styles, plus `className` and `style` on every component.
- **Reduced-motion aware:** they show their final state when the user prefers reduced motion.

## Examples

```tsx
<div style={{ position: "relative", width: "100%", aspectRatio: "3 / 2" }}>
  <img src="/photo.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
  <FibonacciSpiral aspectRatio={1.5} flipX showTilingSquares />
</div>

<div style={{ width: 280, height: 175 }}>
  <FibonacciConfidenceRing score={7.4} confidence={0.35} confidenceLabel="Estimated" />
</div>

<FibonacciLoader size={120} loaded={!!result} score={result?.score} />

<FibonacciScaleBar value={450} unit="m" scaleStep={100} label="Walk to the station" />
```

```ts
const svg = spiralSvg({ width: 1200, height: 630, flipX: true });   // standalone SVG string
const seeds = phyllotaxis(377, { radius: 100 });                     // a sunflower head
const { major, minor } = goldenSplit(960);                           // ≈ 593 and 367
```

The gallery in `examples/` shows everything working:
- the spiral on a photo (load your own);
- portrait, square and panorama frames;
- scores, progress and loading;
- Fibonacci rulers and a φ dashboard;
- an editorial page set on Fibonacci type sizes;
- the golden-angle experiment;
- SVG exports.

```bash
npm install
npm run dev
```

## The science

- **The golden ratio:** φ = (1 + √5) / 2 ≈ 1.618. A line cut so the whole is to the longer part as the longer part is to the shorter.
- **The spiral:** quarter-circle arcs inscribed in a Fibonacci rectangle, F(n+1) × F(n), filled with squares of sides 1, 1, 2, 3, 5, 8, …. `fit: "stretch"` aligns the tiling with the edges of any frame; `fit: "contain"` keeps exact squares and circles.
- **The golden angle:** 360° × (1 − 1/φ) ≈ 137.508°. Seeds turned by this angle fill a disc with no gaps (Vogel, 1979). Change it by a fraction of a degree and the seeds fall into rays.
- **The timing:**
  - `fibonacciStagger` shares a duration across elements in proportion to n^0.6, so large arcs draw slowly and fine details quickly.
  - `fibonacciSpring` uses stiffness 233 and damping 34, both Fibonacci numbers, and settles without a bounce.

## Development

```bash
npm test            # geometry and rendering tests
npm run typecheck
```

## License

MIT © Jimit Mistry
