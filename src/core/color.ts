/**
 * golden-ratio-ui/core/color
 *
 * Colour presets and an alpha helper that accepts any CSS colour.
 */

/** The library's default line colour: warm gold. */
export const GOLD = "rgba(212,175,55,0.88)";

/** Ready-made colours. Any CSS colour string works wherever a `color` prop is accepted. */
export const PRESETS = {
  gold: GOLD,
  goldSoft: "rgba(212,175,55,0.30)",
  goldFaint: "rgba(212,175,55,0.12)",
  emerald: "rgba(16,185,129,0.88)",
  ink: "rgba(17,17,17,0.85)",
  paper: "rgba(250,248,242,0.92)",
} as const;

function hexToRgb(hex: string): [number, number, number] | null {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split("").map(c => c + c).join("");
  if (h.length === 8) h = h.slice(0, 6);
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Returns `color` at opacity `a` (0–1).
 *
 * rgba()/rgb()/hex colours are rewritten exactly (an rgba colour's own alpha is
 * replaced, not multiplied). Anything else (named colours, `currentColor`, CSS
 * variables) falls back to `color-mix()`, which every modern browser supports.
 */
export function withAlpha(color: string, a: number): string {
  const c = color.trim();
  const alpha = Math.round(Math.max(0, Math.min(1, a)) * 1000) / 1000;
  let m = c.match(/^rgba\(\s*([^,]+?)\s*,\s*([^,]+?)\s*,\s*([^,]+?)\s*,\s*[\d.]+\s*\)$/i);
  if (m) return `rgba(${m[1]},${m[2]},${m[3]},${alpha})`;
  m = c.match(/^rgb\(\s*([^,]+?)\s*,\s*([^,]+?)\s*,\s*([^,)]+?)\s*\)$/i);
  if (m) return `rgba(${m[1]},${m[2]},${m[3]},${alpha})`;
  if (/^#[0-9a-f]{3,8}$/i.test(c)) {
    const rgb = hexToRgb(c);
    if (rgb) return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
  }
  return `color-mix(in srgb, ${c} ${Math.round(alpha * 1000) / 10}%, transparent)`;
}
