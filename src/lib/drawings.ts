// What the pen (src/lib/pen.ts) draws on About: the three things in About's hello and the dandelion for Sean's song, both from
// the page Sean had Informe draw (2026-12-28).
import { clamp, ease, ring, rng, type Pt, type Stroke } from './pen';

// ── in the text: 40 units tall. f is the frame, 0 the one they rest on
const W2 = (lines: Pt[][], sharp = false): Stroke[] => lines.map((pts) => ({ pts, w: 2, wob: 1.1, sharp }));
export const DOODLES: Record<string, { w: number; at: (f: number) => Stroke[] }> = {
  // a football that bounces and turns
  ball: { w: 40, at: (f) => {
    const x = 20, y = 21 + [0, -3, -5, -3, 0, 1][f % 6], t = -1.57 + f * .12, at = (a: number, r: number): Pt => [x + Math.cos(a) * r, y + Math.sin(a) * r];
    const five = [0, 1, 2, 3, 4].map((i) => t + i * 1.2566);
    return [...W2([ring(x, y, 14, 16)]), ...W2([[...five, five[0]].map((a) => at(a, 5.2)), ...five.flatMap((a) => [[at(a, 5.2), at(a, 10)], [at(a - .36, 13.6), at(a, 10), at(a + .36, 13.6)]])], true)];
  } },
  // a controller; its two buttons go down in turn
  pad: { w: 54, at: (f) => W2([[[14, 11], [40, 11], [47, 15], [51, 30], [46, 35], [37, 27], [17, 27], [8, 35], [3, 30], [7, 15], [14, 11]], [[16, 14.5], [16, 22.5]], [[12, 18.5], [20, 18.5]],
    ring(36, f % 4 === 1 ? 21.5 : 20.5, f % 4 === 1 ? 1.3 : 2.2, 8), ring(41.5, f % 4 === 3 ? 17 : 16, f % 4 === 3 ? 1.3 : 2.2, 8)]) },
  // a puzzle piece that slides in and out
  piece: { w: 44, at: (f) => { const s = [0, 0, 1.5, 3, 3, 1.5][f % 6];
    return W2([([[6, 13], [16, 13], [15, 9], [18, 5], [22, 6], [23, 10], [21, 13], [31, 13], [31, 21], [35, 19], [39, 21], [39, 25], [35, 27], [31, 25], [31, 36], [6, 36], [6, 13]] as Pt[]).map(([x, y]) => [x + s, y])], true); } },
};

// ── the dandelion: it's drawn, flowers, closes, goes to seed, and the wind takes it. 77 frames at 8 a second
export const DANDELION = { w: 300, h: 112, still: 31, end: 76, fps: 8 };
/** The run that starts by itself, as [second, frame]: the same story in four and a half seconds (what starts by itself has to be over within
 *  five, or needs a button that stops it). The flower and the seed head are held for less, and the wind is quicker. */
export const RUN: [s: number, f: number][] = [[0, 0], [1.2, 14], [1.45, 18], [2.1, 27], [2.4, 34], [4.5, 76]];
export const runFrame = (s: number) => { const i = RUN.findIndex(([t]) => t > s); if (i < 0) return DANDELION.end; const [a, b] = [RUN[i - 1], RUN[i]]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); };
const X = 20, Y = 108; // where the stem meets the ground
const SEEDS = (() => {
  const r = rng(5), all = Array.from({ length: 17 }, (_, i) => ({ a: i * 2.39996, q: Math.sqrt((i + .6) / 17), sp: .75 + r() * .6, ph: r() * 6.28, go: 0 }));
  [...all].sort((m, n) => Math.cos(n.a) * n.q - Math.cos(m.a) * m.q).forEach((s, i) => { s.go = i * .6 + r() * 1.5; }); // the side the wind leaves by goes first
  return all;
})();
const seed = (x: number, y: number, a: number, l: number, alpha = 1): Stroke[] => {
  const tx = x + Math.cos(a) * l, ty = y + Math.sin(a) * l;
  return [{ pts: [[x, y], [tx, ty]], w: 1, wob: .5, alpha }, ...[-.75, -.25, .25, .75].map((d): Stroke => ({ pts: [[tx, ty], [tx + Math.cos(a + d) * 5, ty + Math.sin(a + d) * 5]], w: 1, wob: .6, alpha })),
    { pts: [[x - Math.cos(a), y - Math.sin(a)], [x + Math.cos(a), y + Math.sin(a)]], w: 1.8, wob: .2, alpha }];
};
/** Frame f. `room` is how far right the seeds may go before they've faded; `lift` how high they fly: 1 in the open, less under a line of text. */
export const dandelion = (f: number, room = DANDELION.w, lift = 1): Stroke[] => {
  const out: Stroke[] = [], wind = f > 33 ? ease((f - 33) / 4) * (1 - ease((f - 46) / 6)) : 0, left = 1 - clamp((f - 52) / 7);
  const hx = X - 1 + Math.sin(f * .55) * .7 + wind * 9, hy = Y - 58 + wind * 2;
  out.push({ w: 1.7, pen: 'green', wob: .7, part: Math.min(f / 6, left), pts: Array.from({ length: 9 }, (_, i): Pt => { const u = i / 8, v = 1 - u; return [v * v * X + 2 * u * v * (X - 5) + u * u * hx, v * v * Y + 2 * u * v * (Y - 30) + u * u * hy]; }) });
  for (const [n, [s, l, h]] of [[1, 21, 8], [-1, 18, 7]].entries()) out.push({ w: 1.3, pen: 'green', wob: .8, part: Math.min((f - 4 - n * 2) / 5, left),
    pts: [[X, Y - 1], [X + s * l * .35, Y - h], [X + s * l * .45, Y - h * .6], [X + s * l * .75, Y - h], [X + s * l, Y - h * .5], [X + s * l * .5, Y - 1], [X, Y - 1]] });
  const open = ease((f - 8) / 5), fold = ease((f - 18) / 4), gone = ease((f - 22) / 2);
  if (open > 0 && gone < 1) {
    for (let i = 0; i < Math.ceil(26 * open); i++) {
      const a = i * 2.39996, l = (i % 2 ? 12.5 : 8) * (1 - gone * .5), b = -1.5708 + Math.atan2(Math.sin(a + 1.5708), Math.cos(a + 1.5708)) * (1 - fold * .86), c = Math.cos(b) * l, s = Math.sin(b) * l;
      out.push({ pts: [[hx, hy], [hx + c, hy + s - fold * 2]], w: 3, pen: 'yellow', wob: .9 });
      if (i % 3 === 0) out.push({ pts: [[hx + c * .5, hy + s * .5], [hx + c, hy + s]], w: .9, pen: 'ink', wob: .7 });
    }
    if (fold > .3) for (const s of [-1, 0, 1]) out.push({ pts: [[hx + s, hy + 2], [hx + s * 4, hy - 3], [hx + s * 2, hy - 8 * fold]], w: 2, pen: 'green', wob: .5 });
  }
  const puff = ease((f - 23) / 4);
  if (puff > 0) for (const s of SEEDS) {
    const ox = Math.cos(s.a) * s.q * 3, oy = Math.sin(s.a) * s.q * 3, l = (7 + 8 * s.q) * puff, n = f - 35 - s.go;
    if (n <= 0) { out.push(...seed(hx + ox, hy + oy, s.a + Math.sin(f * .9 + s.ph) * .05, l)); continue; }
    const x = hx + ox + n * (4.5 + 6 * s.sp) * Math.min(1, .4 + n / 8), y = hy + oy - (Math.sin(n * .3 + s.ph) * 6 - Math.sin(s.ph) * 6 + n * 1.1 * s.sp) * lift;
    const up = Math.atan2(Math.sin(-1.35 - s.a), Math.cos(-1.35 - s.a)); // it swings upright as it goes
    out.push(...seed(x, y, s.a + up * ease(n / 6) + Math.sin(n * .6 + s.ph) * .2, l, x > room - 70 ? clamp((room - 12 - x) / 58) : 1));
  }
  return out;
};
