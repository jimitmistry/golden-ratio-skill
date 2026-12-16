/**
 * Renders the README header and example images into assets/ as animated SVGs.
 * Every curve comes from the skill's own core (src/core), so the pictures match the components.
 *
 *   npm run assets
 *
 * Animations are pure CSS inside each SVG (GitHub plays them in READMEs) and stop when the
 * viewer prefers reduced motion, leaving the finished drawing.
 */

const fs = require("fs");
const path = require("path");
const c = require("../.assets-build/core");

const OUT = path.join(__dirname, "..", "assets");
const GOLD = "#d4af37";
const GOLDA = a => `rgba(212,175,55,${a})`;
const EMERALD = "#10b981";
const EMERALDA = a => `rgba(16,185,129,${a})`;
const TEXT = "#ece7dc";
const MUTED = "#a8a194";
const FONT = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const r2 = n => Math.round(n * 100) / 100;
const pc = x => r2(x * 100);

class Doc {
  constructor(w, h, title) { this.w = w; this.h = h; this.title = title; this.css = []; this.defs = []; this.k = 0; }
  /** A looping CSS animation; returns its class name. */
  kf(frames, seconds, delay = 0) {
    const n = `a${this.k++}`;
    this.css.push(`@keyframes ${n}{${frames}}`);
    this.css.push(`.${n}{animation:${n} ${seconds}s linear ${delay}s infinite}`);
    return n;
  }
  render(body) {
    const style = `text{font-family:${FONT}}${this.css.join("")}@media (prefers-reduced-motion: reduce){*{animation:none!important}}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${this.title}"><title>${this.title}</title><style>${style}</style><defs>${this.defs.join("")}</defs>${body}</svg>`;
  }
}

const EASE = "animation-timing-function:cubic-bezier(.4,0,.6,1)";
/** Draw a pathLength=1 stroke from start% to end%, hold, fade at the end of the loop. */
const drawFrames = (s, e, finalOffset = 0) =>
  `0%{stroke-dashoffset:1.01;opacity:1}${r2(s)}%{stroke-dashoffset:1.01;${EASE}}${r2(e)}%{stroke-dashoffset:${finalOffset}}` +
  `90%{stroke-dashoffset:${finalOffset};opacity:1}97%{opacity:0}100%{stroke-dashoffset:${finalOffset};opacity:0}`;
/** Fade something in at t% and out with the loop. */
const appearFrames = t => `0%,${r2(t)}%{opacity:0}${r2(Math.min(t + 4, 89))}%{opacity:1}90%{opacity:1}97%,100%{opacity:0}`;

/** Animated arc spiral on a tiling, drawn outside-in with Fibonacci-tempo timing. */
function spiral(doc, t, { T = 9, start = 0.04, span = 0.5, color = GOLD, colorA = GOLDA, sw = 3, squares = true, lines = true, eye = true } = {}) {
  const ns = t.squares.map(q => q.n);
  const { durs, delays } = c.fibonacciStagger(ns, span, { delay: start, overlap: 0.08 });
  const parts = [];
  if (lines) {
    for (const x of t.divisions.vertical) for (const v of [x, t.width - x])
      parts.push(`<line x1="${r2(v)}" y1="0" x2="${r2(v)}" y2="${t.height}" stroke="${colorA(0.09)}" stroke-width="1"/>`);
    for (const y of t.divisions.horizontal) for (const v of [y, t.height - y])
      parts.push(`<line x1="0" y1="${r2(v)}" x2="${t.width}" y2="${r2(v)}" stroke="${colorA(0.09)}" stroke-width="1"/>`);
  }
  if (squares) t.squares.forEach((q, i) => parts.push(
    `<rect x="${r2(q.x)}" y="${r2(q.y)}" width="${r2(q.width)}" height="${r2(q.height)}" fill="none" stroke="${colorA(r2(0.24 - i * 0.016))}" stroke-width="1"/>`));
  t.squares.forEach((q, i) => {
    const cls = doc.kf(drawFrames(pc(delays[i]), pc(delays[i] + durs[i])), T);
    const w = sw * c.COMPOSITION_STROKE_WEIGHTS[Math.min(i, 9)];
    parts.push(`<path class="${cls}" d="${q.arc.d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="0" fill="none" stroke="${color}" stroke-width="${r2(w)}" stroke-linecap="round"/>`);
  });
  if (eye) {
    const done = pc(start + span);
    const gid = `halo${doc.k++}`;
    doc.defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="${colorA(0.45)}"/><stop offset="1" stop-color="${colorA(0)}"/></radialGradient>`);
    const cls = doc.kf(appearFrames(done), T);
    parts.push(`<g class="${cls}"><circle cx="${r2(t.eye.x)}" cy="${r2(t.eye.y)}" r="${r2(sw * 9)}" fill="url(#${gid})"/><circle cx="${r2(t.eye.x)}" cy="${r2(t.eye.y)}" r="${r2(sw * 1.4)}" fill="${color}"/></g>`);
  }
  return parts.join("");
}

/* ── header.svg ─────────────────────────────────────────────────────────── */
function header(flip = {}) {
  const W = 1280, H = 640, doc = new Doc(W, H, "golden-ratio-skill: Science is art, and art is science.");
  doc.defs.push(`<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17140e"/><stop offset="1" stop-color="#0b0a08"/></linearGradient>`);
  const sx = 868, sy = 46, sw = 346, sh = 560; // portrait golden rectangle on the right
  const t = c.fibonacciTiling(sw, sh, flip);
  const gx = r2((sx + t.eye.x) / W), gy = r2((sy + t.eye.y) / H); // the glow follows the spiral's eye
  doc.defs.push(`<radialGradient id="glow" cx="${gx}" cy="${gy}" r="0.5"><stop offset="0" stop-color="rgba(212,175,55,0.16)"/><stop offset="1" stop-color="rgba(212,175,55,0)"/></radialGradient>`);
  const phiX = r2(W / c.PHI);
  const pills = ["React + Motion components", "Framework-free core", "SVG export"];
  let px = 96;
  const pillSvg = pills.map(p => {
    const w = p.length * 8.6 + 34;
    const s = `<rect x="${px}" y="476" width="${r2(w)}" height="38" rx="19" fill="rgba(212,175,55,0.06)" stroke="rgba(212,175,55,0.38)"/><text x="${r2(px + w / 2)}" y="500" text-anchor="middle" font-size="15" fill="${TEXT}">${p}</text>`;
    px += w + 13;
    return s;
  }).join("");
  const body =
    `<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>` +
    `<line x1="${phiX}" y1="0" x2="${phiX}" y2="${H}" stroke="rgba(212,175,55,0.10)"/>` +
    `<line x1="0" y1="${r2(H / c.PHI)}" x2="${phiX}" y2="${r2(H / c.PHI)}" stroke="rgba(212,175,55,0.06)"/>` +
    `<text x="96" y="168" font-size="17" letter-spacing="4" fill="${GOLD}">GOLDEN-RATIO-SKILL · AN AGENT SKILL</text>` +
    `<text x="92" y="258" font-size="68" font-weight="600" letter-spacing="-1.5" fill="${TEXT}">Science is art,</text>` +
    `<text x="92" y="338" font-size="68" font-weight="600" letter-spacing="-1.5" fill="${TEXT}">and art is science.</text>` +
    `<text x="96" y="400" font-size="21" fill="${MUTED}">Golden spirals, Fibonacci gauges, sunflower loaders and φ layouts,</text>` +
    `<text x="96" y="432" font-size="21" fill="${MUTED}">computed from the Fibonacci tiling and timed on Fibonacci numbers.</text>` +
    pillSvg +
    `<g transform="translate(${sx} ${sy})">${spiral(doc, t, { T: 10, sw: 3.2, span: 0.55 })}</g>`;
  return doc.render(body);
}

/* ── composition.svg: the spiral on a scene, eye on the sun ─────────────── */
function composition() {
  const W = 1200, H = 750, doc = new Doc(W, H, "FibonacciSpiral composing a sunset: the spiral's eye sits on the sun");
  const t = c.fibonacciTiling(W, H, { fit: "stretch" });
  const { x: ex, y: ey } = t.eye;
  doc.defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191428"/><stop offset="0.5" stop-color="#3b2440"/><stop offset="0.78" stop-color="#b8604b"/><stop offset="1" stop-color="#e79a5e"/></linearGradient>`);
  doc.defs.push(`<radialGradient id="sun"><stop offset="0" stop-color="#ffe3a3"/><stop offset="0.55" stop-color="#ffc26b"/><stop offset="1" stop-color="rgba(255,170,90,0)"/></radialGradient>`);
  doc.defs.push(`<clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>`);
  const hill = (base, amp, phase, fill) => {
    let d = `M 0 ${H} L 0 ${base}`;
    for (let x = 0; x <= W; x += 20) d += ` L ${x} ${r2(base - amp * Math.sin((x / W) * Math.PI * 1.6 + phase) - amp * 0.4 * Math.sin((x / W) * Math.PI * 4.2 + phase * 2))}`;
    return `<path d="${d} L ${W} ${H} Z" fill="${fill}"/>`;
  };
  const body = `<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<circle cx="${r2(ex)}" cy="${r2(ey)}" r="190" fill="url(#sun)"/><circle cx="${r2(ex)}" cy="${r2(ey)}" r="62" fill="#ffd894"/>` +
    hill(ey + 40, 26, 0.6, "#4a2a3a") + hill(ey + 90, 34, 2.1, "#2e1c2b") + hill(ey + 150, 40, 4.0, "#1a1119") +
    spiral(doc, t, { T: 10, sw: 3.4, span: 0.55, color: "#f3d27a", colorA: a => `rgba(243,210,122,${a})` }) + `</g>`;
  return doc.render(body);
}

/* ── frames.svg: portrait, square, panorama, eye in different corners ───── */
function frames() {
  const H = 300, gap = 30, top = 24;
  const specs = [
    { name: "Portrait 4:5 · flipX", w: 240, opts: { flipX: true }, g: ["#2b2a3a", "#12121a"] },
    { name: "Square 1:1 · flipY", w: 300, opts: { flipY: true }, g: ["#1f3a33", "#0d1714"] },
    { name: "Panorama 21:9 · flipX + flipY", w: 700, opts: { flipX: true, flipY: true }, g: ["#3a2a1f", "#140e0a"] },
  ];
  const W = gap + specs.reduce((a, s) => a + s.w + gap, 0);
  const doc = new Doc(W, top + H + 56, "FibonacciSpiral laid out for portrait, square and panorama frames");
  let x = gap, body = "";
  specs.forEach((s, i) => {
    doc.defs.push(`<linearGradient id="fg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.g[0]}"/><stop offset="1" stop-color="${s.g[1]}"/></linearGradient><clipPath id="fc${i}"><rect width="${s.w}" height="${H}" rx="14"/></clipPath>`);
    const t = c.fibonacciTiling(s.w, H, { fit: "stretch", ...s.opts });
    body += `<g transform="translate(${x} ${top})"><g clip-path="url(#fc${i})"><rect width="${s.w}" height="${H}" fill="url(#fg${i})"/>${spiral(doc, t, { T: 9, sw: 2.4, start: 0.04 + i * 0.06, span: 0.45 })}</g></g>` +
      `<text x="${x + s.w / 2}" y="${top + H + 34}" text-anchor="middle" font-size="16" fill="${MUTED}">${s.name}</text>`;
    x += s.w + gap;
  });
  return doc.render(`<rect width="${W}" height="${top + H + 56}" fill="#0e0d0b"/>${body}`);
}

/* ── gauge helper (score / confidence / progress), drawn in the 160×100 gauge frame ── */
const ARCS = c.FIBONACCI_ARC_PATHS_REVERSED;
const WEIGHTS = c.REVERSED_STROKE_WEIGHTS;
function gauge(doc, { x, y, w, value, mapping = "arcs", headline, caption, color = GOLD, colorA = GOLDA, track = 0.16, T = 8, start = 0.05, span = 0.42 }) {
  const ns = ARCS.map(a => a.n);
  let fill;
  if (mapping === "arcs") fill = ns.map((_, i) => Math.max(0, Math.min(1, value * 10 - i)));
  else { let rem = value * 143; fill = ns.map(n => { const f = Math.max(0, Math.min(1, rem / n)); rem -= n; return f; }); }
  const { durs, delays } = c.fibonacciStagger(ns, span, { delay: start, overlap: 0.08 });
  let s = `<svg x="${x}" y="${y}" width="${w}" height="${r2(w / 1.6)}" viewBox="0 0 160 100" overflow="visible">`;
  ARCS.forEach((a, i) => { s += `<path d="${a.d}" fill="none" stroke="${colorA(track)}" stroke-width="${r2(1.2 * WEIGHTS[i])}" stroke-linecap="round"/>`; });
  ARCS.forEach((a, i) => {
    if (fill[i] <= 0.001) return;
    const off = r2(1 - fill[i]);
    const cls = doc.kf(drawFrames(pc(delays[i]), pc(delays[i] + durs[i] * Math.max(0.3, fill[i])), off), T);
    s += `<path class="${cls}" d="${a.d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${off}" fill="none" stroke="${color}" stroke-width="${r2(1.2 * WEIGHTS[i])}" stroke-linecap="${fill[i] < 1 ? "butt" : "round"}"/>`;
  });
  const eyeCls = doc.kf(appearFrames(pc(start + span * 0.6)), T);
  s += `<circle class="${eyeCls}" cx="${c.SPIRAL_EYE.x}" cy="${c.SPIRAL_EYE.y}" r="1.6" fill="${color}"/>`;
  const txtCls = doc.kf(appearFrames(pc(start)), T);
  s += `<g class="${txtCls}"><text x="49.4" y="54" text-anchor="middle" font-size="25" font-weight="600" letter-spacing="-0.5" fill="${color}">${headline}</text>`;
  if (caption) s += `<text x="49.4" y="65" text-anchor="middle" font-size="7.6" letter-spacing="0.2" fill="${colorA(0.8)}">${caption}</text>`;
  s += `</g></svg>`;
  return s;
}
const card = (x, y, w, h, title) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#16140f" stroke="#2a261c"/><text x="${x + 18}" y="${y + 28}" font-size="13" fill="${MUTED}">${title}</text>`;

/* ── gauges.svg ─────────────────────────────────────────────────────────── */
function gauges() {
  const cw = 290, ch = 236, gap = 20, W = gap + 4 * (cw + gap), H = ch + 2 * gap;
  const doc = new Doc(W, H, "FibonacciScoreArc and FibonacciConfidenceRing: higher scores reveal more of the spiral");
  const items = [
    { t: "FibonacciScoreArc", v: 0.92, h: "9.2", cap: "Balance" },
    { t: "FibonacciScoreArc", v: 0.61, h: "6.1", cap: "Contrast" },
    { t: "FibonacciScoreArc", v: 0.28, h: "2.8", cap: "Clutter" },
    { t: "FibonacciConfidenceRing", v: 0.74, h: "7.4", cap: "Estimated · 35%", track: 0.04 + 0.35 * 0.24 },
  ];
  let body = `<rect width="${W}" height="${H}" fill="#0e0d0b"/>`;
  items.forEach((it, i) => {
    const x = gap + i * (cw + gap);
    body += card(x, gap, cw, ch, it.t) + gauge(doc, { x: x + 15, y: gap + 52, w: 260, value: it.v, headline: it.h, caption: it.cap, track: it.track ?? 0.16, start: 0.05 + i * 0.04 });
  });
  return doc.render(body);
}

/* ── progress-and-loader.svg ────────────────────────────────────────────── */
function progressAndLoader() {
  const gap = 20, ch = 260, W = 1260, H = ch + 2 * gap;
  const doc = new Doc(W, H, "FibonacciProgressArc filling by length, and the sunflower FibonacciLoader rippling and finished");
  let body = `<rect width="${W}" height="${H}" fill="#0e0d0b"/>`;

  // Progress: line length proportional to progress, with the percentage stepping in tens.
  const px = gap, pw = 420, T = 7, fillEnd = 0.72;
  body += card(px, gap, pw, ch, "FibonacciProgressArc");
  const ns = ARCS.map(a => a.n);
  let g = `<svg x="${px + 40}" y="${gap + 58}" width="340" height="212.5" viewBox="0 0 160 100" overflow="visible">`;
  ARCS.forEach((a, i) => { g += `<path d="${a.d}" fill="none" stroke="${EMERALDA(0.14)}" stroke-width="${r2(1.2 * WEIGHTS[i])}" stroke-linecap="round"/>`; });
  let cum = 0;
  ARCS.forEach((a, i) => {
    const s0 = (cum / 143) * fillEnd, s1 = ((cum + ns[i]) / 143) * fillEnd;
    cum += ns[i];
    const frames = `0%{stroke-dashoffset:1.01;opacity:1}${pc(s0)}%{stroke-dashoffset:1.01}${pc(s1)}%{stroke-dashoffset:0}90%{stroke-dashoffset:0;opacity:1}97%{opacity:0}100%{stroke-dashoffset:0;opacity:0}`;
    const cls = doc.kf(frames, T);
    g += `<path class="${cls}" d="${a.d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="0" fill="none" stroke="${EMERALD}" stroke-width="${r2(1.2 * WEIGHTS[i])}" stroke-linecap="butt"/>`;
  });
  for (let k = 0; k <= 10; k++) {
    const a = (k / 10) * fillEnd, b = k < 10 ? ((k + 1) / 10) * fillEnd : 0.9;
    const frames = k === 0
      ? `0%{opacity:1}${pc(b)}%{opacity:1}${pc(b) + 0.01}%,100%{opacity:0}`
      : `0%,${pc(a)}%{opacity:0}${pc(a) + 0.01}%{opacity:1}${pc(b)}%{opacity:1}${pc(b) + 0.01}%,100%{opacity:0}`;
    const cls = doc.kf(frames, T);
    g += `<text class="${cls}" x="49.4" y="54" text-anchor="middle" font-size="21" font-weight="600" letter-spacing="-0.5" fill="${EMERALD}" opacity="${k === 10 ? 1 : 0}">${k * 10}%</text>`;
  }
  g += `<text x="49.4" y="65" text-anchor="middle" font-size="7.6" letter-spacing="0.2" fill="${EMERALDA(0.8)}">Rendering</text></svg>`;
  body += g;

  // Loader: the sunflower rippling, and the finished state.
  const lx = px + pw + gap, lw = W - lx - gap;
  body += card(lx, gap, lw, ch, "FibonacciLoader · loading, then loaded");
  const flower = (cx, cy, R, ripple, done) => {
    const pts = c.phyllotaxis(89, { cx, cy, radius: R * 0.82 });
    const spacing = R * 0.82 * Math.sqrt(Math.PI / 89);
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(212,175,55,0.14)" stroke-width="2.5"/>`;
    const period = 1.8;
    if (ripple) doc.css.push(`@keyframes rip{0%{opacity:.3}50%{opacity:1}100%{opacity:.3}}`);
    pts.forEach(p => {
      const r = r2(spacing * (0.2 + 0.2 * p.t));
      if (ripple) s += `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="${r}" fill="${GOLD}" style="animation:rip ${period}s ease-in-out ${r2(-(1 - p.t) * period)}s infinite"/>`;
      else s += `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="${r2(r * 0.8)}" fill="${GOLD}" opacity="0.16"/>`;
    });
    if (done) {
      const circ = 2 * Math.PI * R;
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${GOLD}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${r2(circ * 0.84)} ${r2(circ)}" transform="rotate(-90 ${cx} ${cy})"/>` +
        `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="40" font-weight="600" fill="${GOLD}">8.4</text>`;
    }
    return s;
  };
  body += flower(lx + lw * 0.3, gap + 150, 86, true, false);
  body += `<text x="${lx + lw * 0.3}" y="${gap + ch - 12}" text-anchor="middle" font-size="13" fill="${MUTED}">loading: 89 seeds at 137.5°</text>`;
  body += flower(lx + lw * 0.72, gap + 150, 86, false, true);
  body += `<text x="${lx + lw * 0.72}" y="${gap + ch - 12}" text-anchor="middle" font-size="13" fill="${MUTED}">loaded, score=8.4</text>`;
  return doc.render(body);
}

/* ── ruler.svg ──────────────────────────────────────────────────────────── */
function ruler() {
  const W = 1260, gap = 20, rows = [
    { label: "Walk to the station", value: 450, unit: "m", step: 100, n: 7, color: GOLD, colorA: GOLDA },
    { label: "Time to first draft", value: 11, unit: "min", step: 1, n: 8, color: EMERALD, colorA: EMERALDA },
  ];
  const rh = 120, H = gap + rows.length * (rh + gap);
  const doc = new Doc(W, H, "FibonacciScaleBar: rulers marked at Fibonacci multiples");
  const uniq = n => { const o = []; for (const f of [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]) { if (o[o.length - 1] !== f) o.push(f); if (o.length >= n) break; } return o; };
  let body = `<rect width="${W}" height="${H}" fill="#0e0d0b"/>`;
  rows.forEach((r, i) => {
    const y0 = gap + i * (rh + gap), x0 = gap + 30, tw = W - 2 * gap - 60;
    const marks = uniq(r.n).map(f => f * r.step), max = marks[marks.length - 1];
    const X = v => x0 + (Math.min(v, max) / max) * tw;
    const text = v => `${v.toLocaleString("en-US")} ${r.unit}`;
    body += `<rect x="${gap}" y="${y0}" width="${W - 2 * gap}" height="${rh}" rx="16" fill="#16140f" stroke="#2a261c"/>`;
    body += `<text x="${x0}" y="${y0 + 30}" font-size="17" fill="${r.colorA(0.85)}">${r.label}</text>`;
    const ty = y0 + 66;
    [0, ...marks].slice(1).forEach((m, k) => {
      const a = X(k === 0 ? 0 : marks[k - 1]);
      body += `<rect x="${r2(a)}" y="${ty}" width="${r2(X(m) - a)}" height="9" fill="${r.colorA(k % 2 ? 0.2 : 0.11)}"/>`;
    });
    const fillCls = doc.kf(`0%{transform:scaleX(0)}8%{transform:scaleX(0);${EASE}}30%{transform:scaleX(1)}90%{transform:scaleX(1);opacity:1}97%,100%{transform:scaleX(1);opacity:0}`, 7);
    doc.css.push(`.${fillCls}{transform-origin:${x0}px 0;transform-box:view-box}`);
    body += `<rect class="${fillCls}" x="${x0}" y="${ty}" width="${r2(X(r.value) - x0)}" height="9" fill="${r.colorA(0.78)}"/>`;
    let lastRight = -Infinity;
    marks.forEach((m, k) => {
      const x = X(m), last = k === marks.length - 1, label = text(m), half = (label.length * 8.6 + 12) / 2;
      body += `<line x1="${r2(x)}" y1="${ty}" x2="${r2(x)}" y2="${ty + (last ? 16 : 12)}" stroke="${r.colorA(last ? 0.7 : 0.45)}"/>`;
      if (x - half >= lastRight || last) {
        body += `<text x="${r2(x)}" y="${ty + 30}" text-anchor="${last ? "end" : "middle"}" font-size="15" fill="${r.colorA(last ? 0.85 : 0.6)}">${label}</text>`;
        lastRight = x + half;
      }
    });
    const vx = X(r.value), pill = text(r.value), pw = pill.length * 9.4 + 26;
    const pillCls = doc.kf(appearFrames(28), 7);
    body += `<g class="${pillCls}"><rect x="${r2(vx - pw / 2)}" y="${ty - 40}" width="${r2(pw)}" height="28" rx="14" fill="${r.color}"/><text x="${r2(vx)}" y="${ty - 21}" text-anchor="middle" font-size="15" font-weight="600" fill="#111">${pill}</text><line x1="${r2(vx)}" y1="${ty - 12}" x2="${r2(vx)}" y2="${ty}" stroke="${r.color}"/></g>`;
  });
  return doc.render(body);
}

/* ── dashboard.svg ──────────────────────────────────────────────────────── */
function dashboard() {
  const W = 1200, H = 750, k = W / 160, doc = new Doc(W, H, "FibonacciMetricGrid: a dashboard in golden rectangles");
  const cards = [
    { title: "Monthly revenue", value: "$48.2k", delta: "+12.4% vs last month" },
    { title: "Active users", value: "12,840", delta: "+3.1%" },
    { title: "Retention", value: "91%", delta: "+0.8 pt" },
    { title: "NPS", value: "62", delta: "+4" },
    { title: "Uptime", value: "99.98%", delta: "30 days" },
  ];
  const slots = c.FIBONACCI_TILING.slice(0, 5);
  const { delays } = c.fibonacciStagger(slots.map(s => s.n), 0.25, { delay: 0.04, overlap: 0.15 });
  let body = `<rect width="${W}" height="${H}" rx="18" fill="#16140f"/>`;
  c.FIBONACCI_TILING.slice(5).forEach(s => {
    body += `<rect x="${r2(s.x1 * k)}" y="${r2(s.y1 * k)}" width="${r2((s.x2 - s.x1) * k)}" height="${r2((s.y2 - s.y1) * k)}" fill="none" stroke="rgba(212,175,55,0.1)"/>`;
  });
  slots.forEach((s, i) => {
    const x = s.x1 * k, y = s.y1 * k, w = (s.x2 - s.x1) * k, h = (s.y2 - s.y1) * k;
    const cls = doc.kf(drawFrames(pc(delays[i]), pc(delays[i] + 0.12)), 9);
    body += `<rect class="${cls}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="0" fill="none" stroke="rgba(212,175,55,0.5)" stroke-width="1.5"/>`;
    const cd = cards[i], pad = Math.max(10, w * 0.08);
    const vs = Math.min(h * 0.26, w * 0.2, 64), ts = Math.max(11, Math.min(h * 0.07, 18)), ds = Math.max(10, Math.min(h * 0.055, 15));
    const txt = doc.kf(appearFrames(pc(delays[i] + 0.1)), 9);
    const showDelta = h > 130;
    const yb = y + h - pad;
    body += `<g class="${txt}"><rect x="${r2(x + 6)}" y="${r2(y + 6)}" width="${r2(w - 12)}" height="${r2(h - 12)}" rx="6" fill="rgba(212,175,55,0.05)"/>` +
      (showDelta ? `<text x="${r2(x + pad)}" y="${r2(yb)}" font-size="${r2(ds)}" fill="#9bd4b8">${cd.delta}</text>` : "") +
      `<text x="${r2(x + pad)}" y="${r2(yb - (showDelta ? ds * 1.6 : 0))}" font-size="${r2(vs)}" font-weight="600" letter-spacing="-0.5" fill="${TEXT}">${cd.value}</text>` +
      `<text x="${r2(x + pad)}" y="${r2(yb - (showDelta ? ds * 1.6 : 0) - vs * 1.05)}" font-size="${r2(ts)}" fill="${MUTED}">${cd.title}</text></g>`;
  });
  return doc.render(body);
}

/* ── golden-angle.svg ───────────────────────────────────────────────────── */
function goldenAngle() {
  const pw = 400, gap = 20, W = gap + 3 * (pw + gap), H = 470;
  const doc = new Doc(W, H, "Why the golden angle: 137.508° packs seeds without gaps, 137° and 135° break into rays");
  const golden = c.GOLDEN_ANGLE * 180 / Math.PI;
  const panels = [
    { a: golden, cap: `${golden.toFixed(3)}°, the golden angle`, col: GOLD },
    { a: 137, cap: "137.000°, spirals open up", col: "rgba(212,175,55,0.55)" },
    { a: 135, cap: "135.000°, straight rays and gaps", col: "rgba(212,175,55,0.55)" },
  ];
  let body = `<rect width="${W}" height="${H}" fill="#0e0d0b"/>`;
  panels.forEach((p, i) => {
    const x = gap + i * (pw + gap), cx = x + pw / 2, cy = gap + 196;
    body += `<rect x="${x}" y="${gap}" width="${pw}" height="${H - 2 * gap}" rx="16" fill="#16140f" stroke="#2a261c"/>`;
    c.phyllotaxis(377, { cx, cy, radius: 172, angle: p.a * Math.PI / 180 }).forEach(s => {
      body += `<circle cx="${r2(s.x)}" cy="${r2(s.y)}" r="${r2(1.2 + 2.6 * s.t)}" fill="${p.col}" opacity="${r2(0.35 + 0.65 * s.t)}"/>`;
    });
    body += `<text x="${cx}" y="${H - gap - 22}" text-anchor="middle" font-size="16" fill="${i === 0 ? GOLD : MUTED}">${p.cap}</text>`;
  });
  return doc.render(body);
}

// HEADER_VARIANTS=<dir>: write the header in all four spiral orientations to <dir> and stop.
if (process.env.HEADER_VARIANTS) {
  const dir = process.env.HEADER_VARIANTS;
  fs.mkdirSync(dir, { recursive: true });
  const variants = { "header-original": {}, "header-flipY": { flipY: true }, "header-flipX": { flipX: true }, "header-flipX-flipY": { flipX: true, flipY: true } };
  for (const [name, flip] of Object.entries(variants)) fs.writeFileSync(path.join(dir, name + ".svg"), header(flip));
  console.log("wrote", Object.keys(variants).length, "header variants to", dir);
  process.exit(0);
}

fs.mkdirSync(OUT, { recursive: true });
const files = {
  "header.svg": header({ flipX: true, flipY: true }), // option D: the spiral rises toward the headline
  "composition.svg": composition(),
  "frames.svg": frames(),
  "gauges.svg": gauges(),
  "progress-and-loader.svg": progressAndLoader(),
  "ruler.svg": ruler(),
  "dashboard.svg": dashboard(),
  "golden-angle.svg": goldenAngle(),
};
for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), svg);
  console.log(`${name.padEnd(26)} ${(svg.length / 1024).toFixed(1)} KB`);
}
