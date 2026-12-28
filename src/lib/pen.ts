// The pen (2026-12-28): small drawings in the hand's own line, for the pages. A drawing is a list of strokes, a stroke a few points;
// `ink()` turns them into SVG paths whose line goes a little off at every point, a different way for every seed. It's pure, so a page
// draws its still when it's built (no script needed) and the browser can draw it again: a few seeds in turn make it move like a flip book.
// The marks on words are a kit of their own (src/annotate/); this is for things. The drawings are in src/lib/drawings.ts.
export type Pt = [x: number, y: number];
export interface Stroke {
  pts: Pt[];
  w: number;        // the line's width, in the drawing's own units
  pen?: Pen;        // blue unless it says so
  wob?: number;     // how far a point can stray, side to side
  sharp?: boolean;  // corners stay corners; without it the line runs smooth from point to point
  part?: number;    // how much of the line is there yet, 0 to 1
  alpha?: number;
}
const PENS = { blue: 'var(--note)', green: 'var(--code-text)', yellow: 'var(--hilite)', ink: 'var(--ink)', gray: 'var(--pen-gray)' };
export type Pen = keyof typeof PENS;

/** The same numbers every time for the same seed, so the page that's built and the browser draw the same line. */
export const rng = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** A circle the way a hand draws it: it ends a little past where it began. */
export const ring = (x: number, y: number, r: number, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.5 - 1.6; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });

// the first `part` of a line, by length
const cut = (pts: Pt[], part: number): Pt[] => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let left = len.reduce((a, b) => a + b, 0) * part;
  const out: Pt[] = [pts[0]];
  for (const [i, l] of len.entries()) {
    const [a, b] = [pts[i], pts[i + 1]];
    if (l >= left) { const u = l ? left / l : 0; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); break; }
    out.push(b); left -= l;
  }
  return out;
};
const n1 = (n: number) => +n.toFixed(1);
/** One line as an SVG path: smooth between its points (or straight, for `sharp`), each moved up to half of `wob`. */
export const line = (pts: Pt[], r: () => number, wob = 1, sharp = false) => {
  const q = pts.map(([x, y]) => [n1(x + (r() - .5) * wob), n1(y + (r() - .5) * wob)]), last = q.length - 1;
  if (sharp) return `M${q.map((p) => p.join(' ')).join('L')}`;
  return `M${q[0].join(' ')}` + q.slice(1, last).map((p, i) => `Q${p.join(' ')} ${n1((p[0] + q[i + 2][0]) / 2)} ${n1((p[1] + q[i + 2][1]) / 2)}`).join('') + `L${q[last].join(' ')}`;
};
/** A drawing as <path> elements, for the inside of an <svg class="pen-drawn">. Neighbours in the same pen share one path. */
export const ink = (strokes: Stroke[], seed: number) => {
  const r = rng(seed), out: { key: string; d: string }[] = [];
  for (const { pts, w, pen = 'blue', wob = 1, sharp, part = 1, alpha = 1 } of strokes) {
    if (part <= 0 || alpha <= 0) continue;
    const key = `style="stroke:${PENS[pen]}" stroke-width="${w}"${alpha < 1 ? ` opacity="${alpha.toFixed(2)}"` : ''}`, d = line(part < 1 ? cut(pts, part) : pts, r, wob, sharp);
    if (out.at(-1)?.key === key) out.at(-1)!.d += d; else out.push({ key, d });
  }
  return out.map(({ key, d }) => `<path ${key} d="${d}"/>`).join('');
};
