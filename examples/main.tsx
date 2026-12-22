import { StrictMode, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  FibonacciConfidenceRing,
  FibonacciLoader,
  FibonacciMetricGrid,
  FibonacciProgressArc,
  FibonacciScaleBar,
  FibonacciScoreArc,
  FibonacciSpiral,
  GoldenRatioOverlay,
  PRESETS,
} from "golden-ratio";
import { GOLDEN_ANGLE, PHI, PHI_SIZES, fibonacciTiling, phyllotaxis, spiralSvg } from "golden-ratio/core";
import wavePhoto from "../assets/photos/wave.jpg";
import filmFrame from "../assets/film-frame.svg";

const GOLD = PRESETS.gold;

const Section = ({ id, kicker, title, note, children }: { id: string; kicker: string; title: string; note: ReactNode; children: ReactNode }) => (
  <section id={id}>
    <div className="kicker">{kicker}</div>
    <h2>{title}</h2>
    <p className="note">{note}</p>
    {children}
  </section>
);

/* ── Hero ──────────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <header className="hero">
      <div>
        <div className="kicker">golden-ratio-skill</div>
        <h1>Science is art,<br />and art is science.</h1>
        <p className="pitch">
          The same proportion shapes a nautilus shell, a sunflower head and the
          frame of a great photograph. golden-ratio-skill turns it into components:
          a golden spiral that composes your images, scores that grow like a
          shell, loaders that bloom like a sunflower, and layouts cut on φ. Every
          curve is computed, every motion is timed on Fibonacci numbers, and all
          of it is meant to be beautiful.
        </p>
        <pre className="install">git clone https://github.com/jimitmistry/golden-ratio-skill ~/.agents/skills/golden-ratio-skill</pre>
      </div>
      <div className="hero-art"><div style={{ position: "relative", width: "min(100%, 270px)", aspectRatio: String(1 / PHI) }}>
        <FibonacciSpiral aspectRatio={1 / PHI} flipX flipY showTilingSquares strokeWidth={0.7} />
      </div></div>
    </header>
  );
}

/* ── 1. Photo ──────────────────────────────────────────────────────────── */

function useImageRatio(src: string | null) {
  const [ratio, setRatio] = useState<number | null>(null);
  useEffect(() => {
    if (!src) return;
    const img = new Image();
    img.onload = () => setRatio(img.naturalWidth / img.naturalHeight);
    img.onerror = () => setRatio(null);
    img.src = src;
  }, [src]);
  return ratio;
}

function PhotoSpiral() {
  const [src, setSrc] = useState<string | null>(wavePhoto);
  const ratio = useImageRatio(src);
  const [drawMode, setDrawMode] = useState<"segmented" | "smooth" | "single">("segmented");
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [squares, setSquares] = useState(true);
  const [guides, setGuides] = useState(true);
  const [overlay, setOverlay] = useState(false);
  const [run, setRun] = useState(0);
  const aspect = ratio ?? 1.6;

  const exportSvg = () => {
    const svg = spiralSvg({ width: 1600, height: Math.round(1600 / aspect), flipX, flipY, showTilingSquares: squares, showGuideLines: guides });
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    Object.assign(document.createElement("a"), { href: url, download: "golden-spiral.svg" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <Section id="photo" kicker="01 · Composition" title="A golden spiral that composes your photographs"
      note="The wave already curls along the golden spiral: cropped to a golden rectangle, the barrel lands on the eye. Try your own photo, flip the spiral to put the eye on your subject, then export it as SVG.">
      <div className="panel">
        <div style={{
          position: "relative", width: "100%", aspectRatio: String(aspect), borderRadius: 10, overflow: "hidden",
          background: ratio ? `center / cover no-repeat url("${src}")` : "radial-gradient(120% 120% at 70% 70%, #15404a, #04141a)",
        }}>
          <FibonacciSpiral key={`${run}-${drawMode}-${flipX}-${flipY}-${aspect}`} aspectRatio={aspect} drawMode={drawMode}
            flipX={flipX} flipY={flipY} showTilingSquares={squares} showGuideLines={guides} strokeWidth={0.6} />
          {overlay && <GoldenRatioOverlay color="rgba(255,255,255,0.4)" showSecondary />}
        </div>
        <div className="controls">
          <select value={drawMode} onChange={e => setDrawMode(e.target.value as typeof drawMode)} aria-label="Draw mode">
            <option value="segmented">arc by arc</option>
            <option value="smooth">one smooth line</option>
            <option value="single">single sweep</option>
          </select>
          <label><input type="checkbox" checked={flipX} onChange={e => setFlipX(e.target.checked)} /> flip X</label>
          <label><input type="checkbox" checked={flipY} onChange={e => setFlipY(e.target.checked)} /> flip Y</label>
          <label><input type="checkbox" checked={squares} onChange={e => setSquares(e.target.checked)} /> squares</label>
          <label><input type="checkbox" checked={guides} onChange={e => setGuides(e.target.checked)} /> φ lines</label>
          <label><input type="checkbox" checked={overlay} onChange={e => setOverlay(e.target.checked)} /> φ grid</label>
          <button onClick={() => setRun(r => r + 1)}>Replay</button>
          <button onClick={exportSvg}>Export SVG</button>
          <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) setSrc(URL.createObjectURL(f)); }} aria-label="Choose image" />
        </div>
        {src === wavePhoto && <p className="credit">Photo by <a href="https://unsplash.com/@jeremybishop">Jeremy Bishop</a> on <a href="https://unsplash.com/photos/OXMX3R0KKx0">Unsplash</a></p>}
      </div>
    </Section>
  );
}

/* ── 2. Why it works ───────────────────────────────────────────────────── */

function WhyItWorks() {
  return (
    <Section id="why" kicker="02 · Why it works" title="Framing a film still"
      note="The same widescreen frame, cut two ways. Centered, the figure fills the middle and the eye stops there. Reframed on the spiral, the figure sits on the eye, and the strip lights and the long empty wall lead to it.">
      <img src={filmFrame} alt="A widescreen frame cut two ways: the figure centered, then on the golden spiral's eye" style={{ width: "100%", display: "block", borderRadius: 14 }} />
      <p className="credit">Photo by <a href="https://unsplash.com/@jessegc_">Jesse G-C</a> on <a href="https://unsplash.com/photos/OAqakpGbYY0">Unsplash</a></p>
    </Section>
  );
}

/* ── 3. A page laid out on the spiral ──────────────────────────────────── */

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

type Box = { x: number; y: number; width: number; height: number };
const at = (q: Box): CSSProperties => ({ position: "absolute", left: q.x, top: q.y, width: q.width, height: q.height });

function StorePage() {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [spiral, setSpiral] = useState(true);
  const [run, setRun] = useState(0);
  const h = w / 1.6;
  const tiling = useMemo(() => fibonacciTiling(Math.max(w, 1), Math.max(h, 1), { fit: "contain" }), [w, h]);
  const [hero, headline, details, price] = tiling.squares;
  const k = w / 1200; // type scales with the page
  const px = (n: number) => Math.max(9, n * k);
  return (
    <Section id="store" kicker="03 · Layout" title="Layouts with a reading order built in"
      note={<>A live page cut by <code>fibonacciTiling</code>: the product gets the 55 square, the headline 34, the details 21, the price 13, and the Buy button sits on the eye, where the spiral ends and the reader's gaze arrives. Resize the window: the page re-cuts itself.</>}>
      <div className="browser">
        <div className="browser-bar"><span /><span /><span /><div className="url">chrono.shop/one</div></div>
        <div ref={ref} className="store" style={{ height: h || undefined }}>
          {w > 0 && <>
            {tiling.squares.map((q, i) => <div key={i} className="cell" style={at(q)} />)}
            <div style={at(hero)} className="store-hero">
              <img src="./watch.svg" alt="Chrono One watch" />
              <div className="swatches" style={{ fontSize: px(14) }}><i style={{ background: "#132b4a" }} className="on" /><i style={{ background: "#1f4d3a" }} /><i style={{ background: "#c9ced6" }} /> Midnight blue</div>
            </div>
            <div style={{ ...at(headline), padding: `${px(56)}px ${px(40)}px` }}>
              <div className="eyebrow" style={{ fontSize: px(13) }}>New · Chrono One</div>
              <h3 style={{ fontSize: px(58), margin: `${px(14)}px 0 ${px(16)}px` }}>Time,<br />well kept.</h3>
              <p style={{ fontSize: px(18), margin: 0 }}>An automatic watch with a 72-hour reserve and a sunburst blue dial.</p>
              <div style={{ fontSize: px(14.5), marginTop: px(22) }}><span className="stars">★★★★★</span> 4.9 · 2,318 reviews</div>
            </div>
            <div style={{ ...at(details), padding: `${px(40)}px ${px(32)}px` }}>
              <div className="eyebrow muted" style={{ fontSize: px(12) }}>In the box</div>
              <ul className="checks" style={{ fontSize: px(16) }}>
                {["Sapphire crystal", "100 m water resistance", "Five-year warranty", "Spare steel bracelet"].map(f => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div style={at(price)} className="price">
              <strong style={{ fontSize: px(40) }}>$249</strong>
              <span style={{ fontSize: px(13) }}>Free shipping</span>
            </div>
            {spiral && <div className="store-overlay">
              <FibonacciSpiral key={run} aspectRatio={w / h} fit="contain" color="#c8951a" showTilingSquares showSonarRings={false} strokeWidth={0.5} />
              {tiling.squares.filter(q => q.width >= 100 * k).map(q => <span key={q.n} className="n" style={{ left: q.x + 10, top: q.y + 8, fontSize: px(14) }}>{q.n}</span>)}
            </div>}
            <button className="buy" style={{ left: tiling.eye.x, top: tiling.eye.y, fontSize: px(16), padding: `${px(12)}px ${px(24)}px` }}>Buy now</button>
          </>}
        </div>
      </div>
      <div className="controls">
        <label><input type="checkbox" checked={spiral} onChange={e => setSpiral(e.target.checked)} /> show the spiral</label>
        <button onClick={() => { setSpiral(true); setRun(r => r + 1); }}>Replay</button>
      </div>
    </Section>
  );
}

/* ── 4. Frames ─────────────────────────────────────────────────────────── */

function Frames() {
  const frames: { name: string; ratio: number; flipX?: boolean; flipY?: boolean; bg: string }[] = [
    { name: "Portrait 4:5", ratio: 0.8, flipX: true, bg: "linear-gradient(160deg, #2b2a3a, #12121a)" },
    { name: "Square 1:1", ratio: 1, flipY: true, bg: "linear-gradient(200deg, #1f3a33, #0d1714)" },
    { name: "Panorama 21:9", ratio: 21 / 9, flipX: true, flipY: true, bg: "linear-gradient(120deg, #1d2f52, #0a1222)" },
  ];
  return (
    <Section id="frames" kicker="04 · Any frame" title="Any frame, any corner"
      note="Portrait, square or panorama: the Fibonacci tiling is computed for the frame, and the eye can sit in any of the four corners.">
      <div className="frames">
        {frames.map(f => (
          <figure key={f.name} style={{ flex: `${f.ratio} 1 0` }}>
            <div style={{ position: "relative", aspectRatio: String(f.ratio), borderRadius: 10, overflow: "hidden", background: f.bg }}>
              <FibonacciSpiral aspectRatio={f.ratio} flipX={f.flipX} flipY={f.flipY} showTilingSquares strokeWidth={0.45} />
            </div>
            <figcaption>{f.name}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

/* ── 5. Scores ─────────────────────────────────────────────────────────── */

const Tile = ({ title, children, style }: { title: string; children: ReactNode; style?: CSSProperties }) => (
  <div className="tile" style={style}>
    <h3>{title}</h3>
    {children}
  </div>
);

function Scores() {
  return (
    <Section id="scores" kicker="05 · Scores" title="Scores that take up space"
      note="A score reveals the spiral from its innermost curl outward, so a higher score literally occupies more of the frame. Confidence shows as how solid the rest of the spiral looks.">
      <div className="grid">
        <Tile title="FibonacciScoreArc"><div className="gauge"><FibonacciScoreArc score={9.2} label="Balance" /></div></Tile>
        <Tile title="FibonacciScoreArc"><div className="gauge"><FibonacciScoreArc score={6.1} label="Contrast" delay={0.2} /></div></Tile>
        <Tile title="FibonacciScoreArc"><div className="gauge"><FibonacciScoreArc score={2.8} label="Clutter" delay={0.4} /></div></Tile>
        <Tile title="FibonacciConfidenceRing · solid"><div className="gauge"><FibonacciConfidenceRing score={8.4} confidence={0.95} confidenceLabel="Measured" /></div></Tile>
        <Tile title="FibonacciConfidenceRing · estimate"><div className="gauge"><FibonacciConfidenceRing score={7.4} confidence={0.35} confidenceLabel="Estimated" /></div></Tile>
        <Tile title="Ink on paper" style={{ background: "#f6f1e6", borderColor: "#e3dac6" }}>
          <div className="gauge"><FibonacciScoreArc score={7.8} label="Harmony" color={PRESETS.ink} /></div>
        </Tile>
      </div>
    </Section>
  );
}

/* ── 6. Progress and loading ───────────────────────────────────────────── */

function ProgressAndLoading() {
  const [p, setP] = useState(0.38);
  const [running, setRunning] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setP(v => { const n = Math.min(1, v + 0.013 + Math.random() * 0.02); if (n >= 1) setRunning(false); return n; }), 120);
    return () => clearInterval(id);
  }, [running]);
  return (
    <Section id="progress" kicker="06 · Progress & loading" title="Progress that grows like a shell, loading that blooms like a sunflower"
      note="The progress spiral follows live updates. The loader is a phyllotaxis head: 89 seeds, each turned by the golden angle, with a wave of light running outward through the Fibonacci arms.">
      <div className="grid">
        <Tile title={`FibonacciProgressArc · live`}>
          <div className="gauge"><FibonacciProgressArc progress={p} label={p >= 1 ? "Complete" : "Rendering"} color={PRESETS.emerald} /></div>
          <div className="row">
            <input type="range" min={0} max={1} step={0.01} value={p} onChange={e => setP(+e.target.value)} aria-label="Progress" style={{ flex: 1 }} />
            <button onClick={() => { setP(0); setRunning(true); }}>Simulate</button>
          </div>
        </Tile>
        <Tile title="FibonacciLoader">
          <div className="center" style={{ height: 180 }}><FibonacciLoader size={150} loaded={loaded} score={8.4} /></div>
          <div className="row"><button onClick={() => setLoaded(l => !l)}>{loaded ? "Load again" : "Finish loading"}</button></div>
        </Tile>
        <Tile title="FibonacciLoader · emerald, 55 seeds">
          <div className="center" style={{ height: 180 }}><FibonacciLoader size={120} seeds={55} color={PRESETS.emerald} period={1.2} /></div>
        </Tile>
      </div>
    </Section>
  );
}

/* ── 7. Ruler ──────────────────────────────────────────────────────────── */

function Ruler() {
  return (
    <Section id="ruler" kicker="07 · Measure" title="A ruler that counts in Fibonacci"
      note="Marks fall at 1, 2, 3, 5, 8, 13… steps: fine detail near zero, long reach further out. Readings land between two familiar marks.">
      <div className="stack">
        <div className="tile"><FibonacciScaleBar value={450} unit="m" scaleStep={100} label="Walk to the station" /></div>
        <div className="tile"><FibonacciScaleBar value={11} unit="min" scaleStep={1} maxN={8} label="Time to first draft" color={PRESETS.emerald} /></div>
        <div className="tile"><FibonacciScaleBar value={2600} unit="kcal" scaleStep={250} maxN={6} label="Daily energy" /></div>
      </div>
    </Section>
  );
}

/* ── 8. Dashboard ─────────────────────────────────────────────────────────── */

const Card = ({ title, value, delta }: { title: string; value: string; delta: string }) => (
  <div className="card">
    <span className="card-title">{title}</span>
    <strong className="card-value">{value}</strong>
    <span className="card-delta">{delta}</span>
  </div>
);

function Layout() {
  return (
    <Section id="dashboard" kicker="08 · Dashboard" title="A dashboard cut on φ"
      note="FibonacciMetricGrid places its children in the five largest golden rectangles: the most important number gets the most room.">
      <div className="panel">
        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
          <FibonacciMetricGrid showAllTilingLines label="Product dashboard">
            <Card title="Monthly revenue" value="$48.2k" delta="+12.4% vs last month" />
            <Card title="Active users" value="12,840" delta="+3.1%" />
            <Card title="Retention" value="91%" delta="+0.8 pt" />
            <Card title="NPS" value="62" delta="+4" />
            <Card title="Uptime" value="99.98%" delta="30 days" />
          </FibonacciMetricGrid>
        </div>
      </div>
    </Section>
  );
}

/* ── 9. Editorial ──────────────────────────────────────────────────────── */

function Editorial() {
  const [major, minor] = [PHI, 1];
  return (
    <Section id="editorial" kicker="09 · Typography" title="An editorial page on φ"
      note={<>Columns split by <code>goldenSplit</code>, type set on <code>PHI_SIZES</code> (8, 13, 21, 34, 55): every size is a Fibonacci number.</>}>
      <div className="paper">
        <div style={{ display: "grid", gridTemplateColumns: `${major}fr ${minor}fr`, gap: PHI_SIZES.lg }}>
          <article>
            <div style={{ fontSize: PHI_SIZES.sm, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8a6d1f" }}>Proportion</div>
            <h3 style={{ fontSize: PHI_SIZES.xl, lineHeight: 1.05, margin: `${PHI_SIZES.xs}px 0 ${PHI_SIZES.md}px`, fontWeight: 600, letterSpacing: "-0.02em" }}>
              The ratio that keeps turning up
            </h3>
            <p style={{ fontSize: PHI_SIZES.md - 3, lineHeight: PHI, margin: 0 }}>
              Divide a line so the whole is to the longer part as the longer part is to the shorter, and you get φ,
              about 1.618. Keep cutting golden rectangles out of what remains and a spiral appears. Seeds that turn by
              the golden angle pack without gaps. It is arithmetic, and it is also why these shapes feel settled to
              the eye.
            </p>
          </article>
          <aside style={{ borderLeft: "1px solid #d8cdb4", paddingLeft: PHI_SIZES.md, position: "relative" }}>
            <div style={{ fontSize: PHI_SIZES.sm, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8a6d1f" }}>φ in numbers</div>
            <ul style={{ fontSize: PHI_SIZES.sm + 2, lineHeight: 1.9, paddingLeft: 18, margin: `${PHI_SIZES.xs}px 0 0` }}>
              <li>φ = (1 + √5) / 2 ≈ 1.618</li>
              <li>1/φ = φ − 1 ≈ 0.618</li>
              <li>Golden angle ≈ {(GOLDEN_ANGLE * 180 / Math.PI).toFixed(3)}°</li>
              <li>89 / 55 ≈ {(89 / 55).toFixed(4)}</li>
            </ul>
            <div style={{ position: "relative", aspectRatio: "1.618", marginTop: PHI_SIZES.md, borderRadius: 6, background: "#efe6d2" }}>
              <FibonacciSpiral aspectRatio={1.618} fit="contain" color={PRESETS.ink} showTilingSquares showSonarRings={false} strokeWidth={0.7} />
            </div>
          </aside>
        </div>
      </div>
    </Section>
  );
}

/* ── 10. Nature ─────────────────────────────────────────────────────────── */

function Sunflower({ angleDeg, color = GOLD }: { angleDeg: number; color?: string }) {
  const pts = useMemo(() => phyllotaxis(377, { radius: 46, angle: angleDeg * Math.PI / 180 }), [angleDeg]);
  return (
    <svg viewBox="-50 -50 100 100" style={{ width: "100%", display: "block" }} aria-label={`Seeds at ${angleDeg}°`} role="img">
      {pts.map(p => <circle key={p.i} cx={p.x} cy={p.y} r={0.55 + 1.2 * p.t} fill={color} opacity={0.35 + 0.65 * p.t} />)}
    </svg>
  );
}

function Nature() {
  const golden = +(GOLDEN_ANGLE * 180 / Math.PI).toFixed(3);
  return (
    <Section id="nature" kicker="10 · Science is art" title="Why the golden angle"
      note="Turn each new seed by the golden angle and the seeds fill the disc with no gaps and no straight spokes. Nudge the angle a fraction of a degree and the pattern breaks into rays. The beauty is the efficiency.">
      <div className="grid three">
        <figure className="tile"><Sunflower angleDeg={golden} /><figcaption>{golden}°, the golden angle</figcaption></figure>
        <figure className="tile"><Sunflower angleDeg={137} color={PRESETS.goldSoft} /><figcaption>137.000°, spirals start to open</figcaption></figure>
        <figure className="tile"><Sunflower angleDeg={135} color={PRESETS.goldSoft} /><figcaption>135.000°, straight rays and gaps</figcaption></figure>
      </div>
    </Section>
  );
}

/* ── 11. Export ─────────────────────────────────────────────────────────── */

function Export() {
  const variants = [
    { name: "Gold on ink", svg: spiralSvg({ width: 800, height: 500, background: "#121110", showTilingSquares: true }) },
    { name: "Ink on paper", svg: spiralSvg({ width: 800, height: 500, background: "#f6f1e6", color: PRESETS.ink, showTilingSquares: true, flipX: true }) },
    { name: "Emerald, portrait", svg: spiralSvg({ width: 500, height: 800, background: "#0c1512", color: PRESETS.emerald, flipY: true }) },
  ];
  return (
    <Section id="export" kicker="11 · Anywhere" title="Static SVG, no React required"
      note={<><code>spiralSvg()</code> from <code>golden-ratio/core</code> returns a self-contained SVG string: for print, share images or the server.</>}>
      <div className="frames">
        {variants.map((v, i) => (
          <figure key={v.name} style={{ flex: `${i === 2 ? 0.625 : 1.6} 1 0` }}>
            <img alt={v.name} src={`data:image/svg+xml;utf8,${encodeURIComponent(v.svg)}`} style={{ width: "100%", display: "block", borderRadius: 10 }} />
            <figcaption>{v.name}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

function App() {
  return (
    <main>
      <Hero />
      <PhotoSpiral />
      <WhyItWorks />
      <StorePage />
      <Frames />
      <Scores />
      <ProgressAndLoading />
      <Ruler />
      <Layout />
      <Editorial />
      <Nature />
      <Export />
      <footer>Science is art and art is science. · golden-ratio-skill · MIT</footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
