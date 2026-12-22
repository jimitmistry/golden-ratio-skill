<p align="center">
  <img src="assets/header.svg" alt="golden-ratio-skill. Science is art, and art is science." width="100%">
</p>

<p align="center">
  <b>An Agent Skill for golden-ratio and Fibonacci design.</b><br>
  Golden spirals that compose your images, scores that grow like a shell,<br>
  loaders that bloom like a sunflower, and layouts cut on φ.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#examples">Examples</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#the-science">The science</a>
</p>

---

The same proportion shapes a nautilus shell, the seeds of a sunflower and the frame of a great photograph. This skill lets your coding agent bring it into any project: every curve is computed from the Fibonacci tiling and the golden angle, and every motion is timed on Fibonacci numbers. Ask for it in plain words; the agent copies the parts it needs into your code. There is no package to install from a registry.

## Install

golden-ratio-skill follows the open [Agent Skills](https://agentskills.io) standard: a folder with a `SKILL.md` file. It works with any coding agent that supports skills.

**Any agent.** Clone the repository into the folder where your agent looks for skills, keeping the folder name `golden-ratio-skill` (the standard requires the folder to match the skill's name):

```bash
git clone https://github.com/jimitmistry/golden-ratio-skill <your-agent-skills-folder>/golden-ratio-skill
```

`~/.agents/skills/` is the shared location that most agents read, so this one command covers several of them:

```bash
git clone https://github.com/jimitmistry/golden-ratio-skill ~/.agents/skills/golden-ratio-skill
```

**Per agent**, from each vendor's documentation:

| Agent | For you (all projects) | For one project |
|---|---|---|
| OpenAI Codex | `~/.agents/skills/` | `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` or `~/.agents/skills/`, or run `gemini skills install https://github.com/jimitmistry/golden-ratio-skill.git` | `.gemini/skills/` or `.agents/skills/` |
| GitHub Copilot (incl. VS Code) | `~/.copilot/skills/` or `~/.agents/skills/` | `.github/skills/`, `.agents/skills/` or `.claude/skills/` |
| OpenCode | `~/.config/opencode/skills/` or `~/.agents/skills/` | `.opencode/skills/` or `.agents/skills/` |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Any other agent | the folder its skills documentation names | |

Using Claude Code alongside the others? Clone once into `~/.agents/skills/` and link it:

```bash
ln -s ~/.agents/skills/golden-ratio-skill ~/.claude/skills/golden-ratio-skill
```

To update later, run `git pull` inside the folder.

### Then just ask

- *"Put a golden spiral over the hero photo, with the eye on the subject."*
- *"Show these review scores as Fibonacci gauges, with confidence."*
- *"Use the sunflower loader while the analysis runs, then show the score."*
- *"Lay out the dashboard in golden rectangles and set the type on Fibonacci sizes."*
- *"Export a golden-spiral SVG for our OG image."*

The agent reads [`SKILL.md`](SKILL.md), copies the components from `src/` into your project, installs [`motion`](https://motion.dev) (the only runtime dependency for the React parts) and wires everything in.

## Examples

Every image below is generated from the skill's own geometry code (`npm run assets`), so it shows exactly what the components draw.

### A golden spiral that composes your photographs

<img src="assets/composition.svg" alt="A golden spiral and its Fibonacci squares, numbered 55, 34, 21 and 13, drawn over a photo of a breaking wave, with the eye on the barrel" width="100%">

The wave already curls along the golden spiral. Cropped to a golden rectangle, the barrel lands exactly on the eye, and the Fibonacci squares (55, 34, 21, 13, 8 ...) show the proportions the eye follows. Use it as a crop guide in a photo editor, a portfolio or a gallery.

```tsx
<div style={{ position: "relative", aspectRatio: "1.618" }}>
  <img src="/wave.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
  <FibonacciSpiral aspectRatio={1.618} showTilingSquares />
</div>
```

<sub>Photo by [Jeremy Bishop](https://unsplash.com/@jeremybishop) on [Unsplash](https://unsplash.com/photos/OXMX3R0KKx0).</sub>

### Why it works: framing a film still

<img src="assets/film-frame.svg" alt="A widescreen 2.39:1 frame of a figure leaning on a long wall under two strip lights, cut two ways: centered, then reframed so the figure sits on the golden spiral's eye" width="100%">

The same frame, cut two ways. Centered, the figure fills the middle and the eye stops there. Reframed on the spiral, the figure sits on the eye, and the strip lights and the long empty wall become the sweep that leads to it. The tiling follows any aspect ratio, including widescreen cinema.

```tsx
<FibonacciSpiral aspectRatio={2.39} showTilingSquares />
```

<sub>Photo by [Jesse G-C](https://unsplash.com/@jessegc_) on [Unsplash](https://unsplash.com/photos/OAqakpGbYY0).</sub>

### Layouts with a reading order built in

<img src="assets/layout.svg" alt="A store page whose sections fill the Fibonacci squares: the watch in 55, the headline in 34, details in 21, the price in 13, and the Buy button on the spiral's eye" width="100%">

The same tiling divides a page. Each section gets a square in order of importance, from the product image (55) to the headline (34), the details (21) and the price (13), and the call to action sits on the eye, where the spiral ends and the reader's gaze arrives.

```tsx
import { fibonacciTiling } from "@/components/golden-ratio/core";

const { squares, eye } = fibonacciTiling(1200, 750);
const [product, headline, details, price] = squares; // n = 55, 34, 21, 13
// Place each section at its square's x, y, width and height,
// and put the Buy button at eye.x, eye.y.
```

### Any frame, any corner

<img src="assets/frames.svg" alt="Golden spirals laid out for portrait, square and panorama frames" width="100%">

The tiling is computed for each frame's own proportions, and `flipX` / `flipY` move the eye to any corner.

```tsx
<FibonacciSpiral aspectRatio={4 / 5} flipX />
<FibonacciSpiral aspectRatio={21 / 9} flipX flipY />
```

### Scores that take up space

<img src="assets/gauges.svg" alt="Score gauges at 9.2, 6.1 and 2.8, and a confidence ring at 7.4 with 35% confidence" width="100%">

A score reveals the spiral from its innermost curl outward, so a higher score literally occupies more of the frame. Confidence shows as how solid the rest of the spiral looks.

```tsx
<FibonacciScoreArc score={9.2} label="Balance" />
<FibonacciConfidenceRing score={7.4} confidence={0.35} confidenceLabel="Estimated" />
```

### Progress that grows like a shell, loading that blooms like a sunflower

<img src="assets/progress-and-loader.svg" alt="A progress spiral filling to 100%, a sunflower loader rippling, and a finished loader showing 8.4" width="100%">

- **Progress is length-proportional:** 40% draws 40% of the line.
- **The loader is a phyllotaxis head:** 89 seeds, each turned by the golden angle, with a wave of light running through the Fibonacci arms. When loading finishes it resolves into the result.

```tsx
<FibonacciProgressArc progress={0.62} label="Rendering" color={PRESETS.emerald} />
<FibonacciLoader size={120} loaded={!!result} score={result?.score} />
```

### A ruler that counts in Fibonacci

<img src="assets/ruler.svg" alt="Fibonacci-step rulers for distance and time" width="100%">

Marks fall at 1, 2, 3, 5, 8, 13… steps: fine detail near zero, long reach further out.

```tsx
<FibonacciScaleBar value={450} unit="m" scaleStep={100} label="Walk to the station" />
```

### A dashboard cut on φ

<img src="assets/dashboard.svg" alt="Five metrics placed in the five largest golden rectangles" width="100%">

`FibonacciMetricGrid` places up to five children in the five largest golden rectangles, so the most important number gets the most room.

```tsx
<div style={{ position: "relative", aspectRatio: "16 / 10" }}>
  <FibonacciMetricGrid>
    <Revenue /><ActiveUsers /><Retention /><Nps /><Uptime />
  </FibonacciMetricGrid>
</div>
```

### Science is art: why the golden angle

<img src="assets/golden-angle.svg" alt="Seeds at 137.508 degrees pack perfectly; at 137 degrees spirals open; at 135 degrees they fall into rays" width="100%">

Turn each seed by the golden angle (≈ 137.508°) and the seeds fill the disc with no gaps. Nudge the angle by half a degree and the pattern opens into spirals; by two and a half degrees it breaks into straight rays. The beauty is the efficiency.

```ts
const seeds = phyllotaxis(377, { radius: 200 });   // from the core, no React needed
```

## What's inside

| Component | What it does |
|---|---|
| `FibonacciSpiral` | Animated golden-spiral composition overlay, for any frame and any corner |
| `GoldenRatioOverlay` | Static φ-division guide lines |
| `FibonacciScoreArc` | A score shown by how much of the spiral it reveals |
| `FibonacciConfidenceRing` | A score plus how certain it is |
| `FibonacciProgressArc` | Live progress, length-proportional |
| `FibonacciLoader` | The sunflower loader that resolves into a result |
| `FibonacciScaleBar` | A ruler marked at Fibonacci multiples |
| `FibonacciMetricGrid` | Up to five children in golden rectangles |
| `useFibonacciLayout` | Pixel positions of those rectangles |

**`src/core`** works without React and has no dependencies:
- `fibonacciTiling` for any frame;
- `phyllotaxis` and `GOLDEN_ANGLE`;
- `goldenSplit` and `PHI_SIZES`;
- Fibonacci easing, stagger and spring;
- `spiralSvg` for standalone SVG export: print, share images, OG cards.

All components are:
- **Gold by default:** any CSS colour works.
- **Free of CSS frameworks:** inline styles, plus `className` and `style` on every component.
- **Reduced-motion aware:** they show their final state when the user prefers reduced motion.

### Use it without an agent

Copy `src/` into your project, e.g. as `src/components/golden-ratio/`, then install `motion` and import:

```tsx
import { FibonacciSpiral, FibonacciScoreArc } from "@/components/golden-ratio";
import { spiralSvg, goldenSplit } from "@/components/golden-ratio/core";
```

## The science

- **The golden ratio:** φ = (1 + √5) / 2 ≈ 1.618. A line cut so the whole is to the longer part as the longer part is to the shorter.
- **The spiral:** quarter-circle arcs inscribed in a Fibonacci rectangle, F(n+1) × F(n), filled with squares of sides 1, 1, 2, 3, 5, 8, ….
  - `fit: "stretch"` aligns the tiling with the edges of any frame.
  - `fit: "contain"` keeps exact squares and circles.
- **The golden angle:** 360° × (1 − 1/φ) ≈ 137.508°. It packs seeds with no gaps (Vogel, 1979).
- **The timing:**
  - `fibonacciStagger` shares a duration across elements in proportion to n^0.6, so large arcs draw slowly and fine details quickly.
  - `fibonacciSpring` uses stiffness 233 and damping 34, both Fibonacci numbers, and settles without a bounce.

## Development

```bash
npm install
npm run dev         # interactive gallery of every component (load your own photo)
npm test            # geometry and rendering tests
npm run typecheck
npm run assets      # regenerate the README images in assets/
```

## License

MIT © Jimit Mistry
