// The drawings. Every mark is placed by hand, point by point, in ems of the type it marks:
//   [x, y, pressure, 1?]   x from the left of the word, y from its baseline (up is minus), a 4th value = the pen turns sharply here
// Pressure is the line's width in px at 64px type (annotate.ts thins it for small type).
// A drawing gets the word's own width `w`, so a long word gets a longer drawing, more strokes or a different one, never a scaled one.
export type Pt = [number, number, number, 1?];
export interface Stroke { p: Pt[]; nib?: [number, number] } // nib: a flat highlighter tip, half its width as a vector
export interface Room { w: number; t: number; b: number; open?: '' | 'l' | 'r' | 'lr' } // top and bottom of what's marked; open: the mark goes on over a line break
export type Draw = (w: number, r: Room) => Stroke[];
export interface Pen { draw: Draw; at?: 'word' | 'before' | 'left' | 'line'; tone?: string; gap?: number; steady?: boolean } // gap: how far an arrow stays from both ends, in ems; steady: drawn exactly as placed, no hand shake
// The rule for a drawing: one plain gesture. No loops, and no curve that isn't needed.
const s = (...p: Pt[]): Stroke => ({ p });
const cyc = (a: number[], i: number) => a[i % a.length];

// ---- underline ----
// one pull, four passes: up and across, back, across, and a short last one (notability.com)
const scribble: Draw = (w) => w > 5.5
  ? [s([-.1, .24, 1.4], [.3 * w, .15, 2.2], [.7 * w, .12, 2.6], [w + .2, -.03, 2.1, 1], [w - 1.3, .13, 2.9], [w - 3.6, .46, 3.6, 1], [w - 2, .27, 3.2], [w + .06, .1, 2.5, 1], [w - 1, .27, 3], [w - 2.2, .47, 3.8])]
  : w > 2.6
    ? [s([.08 * w, .24, 1.1], [.38 * w, .13, 1.8], [.64 * w, .05, 2.3], [w - .06, -.045, 1.9, 1], [.66 * w, .15, 2.6], [.24 * w, .49, 3.3, 1], [.5 * w, .31, 2.9], [.92 * w, .12, 2.3, 1], [.72 * w, .27, 2.8], [.5 * w, .45, 3.4])]
    : [s([-.3, .27, 1.3], [.22 * w, .15, 2.1], [.62 * w, .05, 2.7], [w + .3, -.06, 2.2, 1], [.7 * w, .13, 3], [0, .47, 3.8, 1], [.4 * w, .31, 3.4], [w + .16, .115, 2.7, 1], [.84 * w, .26, 3.2], [.49 * w, .45, 3.8])];
// one clean line, the same weight all the way
const line: Draw = (w) => [s([-.05, .165, 3], [.5 * w, .15, 3.2], [w + .07, .135, 2.8])];
// one fast stroke: lands heavy, sags, leaves the paper rising (the signature on jhey.dev). A long phrase takes two pulls
const swipe: Draw = (w) => w > 6
  ? [s([-.12, .17, 4.2], [.08, .19, 3.8], [.3 * w, .22, 3], [.56 * w, .17, 1.6]), s([.5 * w, .23, 1.6], [.6 * w, .225, 3.2], [.85 * w, .19, 3], [w + .42, .04, 1])]
  : [s([-.14, .16, 4.4], [.06, .19, 4], [.45 * w, .23, 3], [.8 * w, .18, 2.4], [w + .4, -.01, 1])];
// two strokes, the second shorter and not quite parallel (the copy editor's double line)
const twice: Draw = (w) => [s([-.1, .17, 3.4], [.3 * w, .19, 3], [.72 * w, .13, 2.8], [w + .22, .05, 1.1]), s([.16 * w, .39, 1.4], [.3 * w, .35, 3], [.66 * w, .31, 3.2], [w - .1 * w, .23, 1.2])];
// ---- strike ----
// one confident line, rising (the editor's "delete word")
const dash: Draw = (w) => w > 6
  ? [s([-.2, -.19, 2.4], [.25 * w, -.25, 3.4], [.55 * w, -.24, 3.2], [w + .3, -.35, 1])]
  : [s([-.2, -.17, 2.2], [.3 * w, -.25, 3.6], [.7 * w, -.3, 3.3], [w + .2, -.4, 1])];
// three hard passes on top of each other (Roosevelt's draft of the Pearl Harbor speech)
const passes: Draw = (w) => {
  const o: Stroke[] = [], n = Math.max(1, Math.round(w / 5)), c = w / n; // a long phrase goes in chunks, the way a hand moves along
  for (let i = 0; i < n; i++) { const a = i * c, b = a + c, k = i % 2 ? .03 : 0;
    o.push(s([a - .14, -.2 - k, 1.8], [a + .4 * c, -.31 + k, 3.4], [b + .06, -.3, 3, 1], [a + .55 * c, -.2 + k, 3.8], [a + .03, -.13, 3.4, 1], [a + .5 * c, -.235, 4], [b + (i < n - 1 ? .02 : .24), -.36 - k, 1.4])); }
  return o;
};
// gone: up and down until you can't read it
const scratch: Draw = (w) => {
  const step = w > 5 ? .2 : .16, n = Math.max(5, Math.round((w + .1) / step)), p: Pt[] = [[-.12, -.1, 2]];
  for (let i = 0; i <= n; i++) p.push([i * step + .1, -.66 + cyc([0, .08, -.05, .04, .1, -.02], i), cyc([3, 3.6, 2.7], i), 1], [i * step + .02, .05 + cyc([.03, -.06, .06, 0, -.03], i), cyc([4.2, 3.6, 4.4, 3.9], i), 1]);
  p.push([w + .3, -.42, 1.2]); return [s(...p)];
};
// ---- write-in: the caret. The words themselves are type, set above the line ----
const caret: Draw = () => [s([-.21, .36, 2], [-.08, .12, 2.8], [.02, -.06, 2.8, 1], [.1, .12, 3], [.23, .33, 1.5])];
const none: Draw = () => [];

// ---- circle ----
// a mark that crosses a line break is drawn as two open halves
const halves = (w: number, o: string, k: number): Stroke[] => o === 'lr'
  ? [s([-.1, -.82, 2 * k], [.5 * w, -.86, 3 * k], [w + .1, -.84, 2 * k]), s([-.1, .22, 2 * k], [.5 * w, .25, 3 * k], [w + .1, .2, 2 * k])]
  : o === 'r'
    ? [s([w + .16, -.86, 1.4 * k], [.5 * w, -.92, 2.8 * k], [.02, -.84, 3.2 * k], [-.36, -.44, 3.2 * k], [-.2, .06, 3.2 * k], [.3, .26, 3 * k], [.7 * w, .27, 2.6 * k], [w + .12, .22, 1.4 * k])]
    : [s([-.16, -.84, 1.4 * k], [.5 * w, -.91, 2.8 * k], [w - .02, -.8, 3.2 * k], [w + .36, -.36, 3.2 * k], [w + .18, .1, 3.2 * k], [w - .3, .27, 3 * k], [.4 * w, .26, 2.6 * k], [-.14, .21, 1.4 * k])];
// round once, then half again on a different line, both ends left hanging (hey.com)
const loose: Draw = (w, r) => r.open ? halves(w, r.open, 1.1) : [s([-.4, .0, 1.6], [-.42, -.42, 3], [-.1, -.8, 3.8], [.36 * w, -.99, 4.2], [.84 * w, -.96, 3.8], [w + .27, -.72, 3.4], [w + .36, -.32, 3.4], [w + .02, .07, 3.8], [.56 * w, .25, 4.1], [.1 * w, .19, 4.1], [-.3, -.1, 3.8], [-.27, -.5, 3.3], [.12 * w, -.83, 3], [.58 * w, -.92, 2.9], [w + .12, -.84, 3.1], [w + .5, -.5, 3.3], [w + .42, -.06, 3.3], [w - .1, .21, 2.6], [.72 * w, .33, 1.2])];
// an even oval round the word, squarer as the word gets longer so it clears the corners. a: where the pen lands, turn: how far it goes (1 = all the way), in degrees and turns
const oval = (w: number, a: number, turn: number, grow: number, out: number, k: number[]): Stroke => {
  const n = 28, e = 2 / (2 + Math.min(1.4, Math.max(0, w - 1.5) * .27)), sg = (v: number) => Math.sign(v) * Math.abs(v) ** e, p: Pt[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, q = (a - 360 * turn * u) * Math.PI / 180, g = 1 + grow * (.5 - u), x = sg(Math.cos(q)) * (w / 2 + out) * g, y = sg(Math.sin(q)) * .6 * g, j = u * (k.length - 1), m = Math.min(k.length - 2, Math.floor(j));
    p.push([w / 2 + x, -.35 + y - .012 * x, k[m] + (k[m + 1] - k[m]) * (j - m)]); }
  return { p };
};
// once round, and the ends pass each other at the top (oluwatobisalawu.com)
const once: Draw = (w, r) => r.open ? halves(w, r.open, .9) : [oval(w, -78, 1.07, .09, .27, [1.6, 2.9, 3.1, 3.1, 2.9, 1.4])];
// nearly round: the ends don't meet
const ajar: Draw = (w, r) => r.open ? halves(w, r.open, .9) : [oval(w, -48, .9, .03, .27, [1.8, 3, 3.3, 3.2, 2.8, 1.4])];
// the marker: one slow turn that doesn't quite close (the site's decision circle, redrawn)
const marker: Draw = (w, r) => r.open ? halves(w, r.open, 2) : [s([.92 * w, -.72, 3.8], [.66 * w, -.93, 5.6], [.34 * w, -.97, 6.4], [.06 * w - .08, -.74, 6.3], [-.32, -.32, 6.2], [.06 * w - .08, .1, 6.6], [.36 * w, .31, 6.9], [.72 * w, .26, 6.5], [w + .1, .04, 6.2], [w + .3, -.34, 6], [w + .12, -.76, 5.4], [w - .16 * w, -1.04, 4.6], [w - .4 * w, -1.13, 3])];
// ---- box ----
// four strokes that overshoot their corners (steveruiz.me)
const boxOf = (w: number, { t, b, open = '' }: Room, k: number) => ({ l: -.2, r: w + .2, t: t - .16, b: b + .14, nl: open.includes('l'), nr: open.includes('r'), k });
const crate: Draw = (w, q) => { const { l, r, t, b, nl, nr } = boxOf(w, q, 1), m = (t + b) / 2, o: Stroke[] = [s([l - (nl ? 0 : .16), t + .03, 2.8], [w * .4, t - .03, 3.4], [r + (nr ? 0 : .22), t - .01, 2])];
  if (!nr) o.push(s([r - .02, t - .15, 2.6], [r + .03, m, 3.4], [r - .03, b + .2, 2.2]));
  o.push(s([r + (nr ? 0 : .17), b - .02, 2.6], [w * .6, b + .04, 3.4], [l - (nl ? 0 : .2), b, 2.2]));
  if (!nl) o.push(s([l + .02, b + .18, 2.6], [l - .03, m, 3.4], [l + .03, t - .19, 1.8]));
  return o; };
// one pull, soft corners, runs past where it began (figma.com/figjam)
const pull: Draw = (w, q) => { const { l, r, t, b, nl, nr } = boxOf(w, q, 1), c = .17, m = (t + b) / 2;
  if (nl || nr) return crate(w, q);
  return [s([l + .06, t + .22, 1.6], [l + .1, t + .02, 3], [l + c + .16, t - .03, 3.2], [w * .5, t + .01, 3.2], [r - c, t - .02, 3.2], [r + .02, t + .1, 3.2], [r + .03, m, 3.2], [r - .01, b - .1, 3.2], [r - c, b + .02, 3.2], [w * .5, b - .02, 3.2], [l + c, b + .01, 3.2], [l, b - .1, 3.2], [l - .03, m, 3], [l - .01, t + .02, 2.8], [l + .16, t - .13, 2.6], [l + .8, t - .11, 1.2])]; };
// just the corners (a designer's crop marks)
const corners: Draw = (w, q) => { const { l, r, t, b, nl, nr } = boxOf(w, q, 1), e = .3, o: Stroke[] = [];
  if (!nl) o.push(s([l + .01, t + e, 2], [l - .02, t - .02, 3.2, 1], [l + e + .08, t + .01, 1.6]));
  if (!nr) o.push(s([r - e, t - .02, 2], [r + .02, t, 3.2, 1], [r - .01, t + e + .05, 1.6]), s([r + .01, b - e, 2], [r, b + .02, 3.2, 1], [r - e - .06, b, 1.6]));
  if (!nl) o.push(s([l + e + .04, b + .01, 2], [l, b, 3.2, 1], [l - .01, b - e, 1.6]));
  return o; };

// ---- highlight: a flat tip, held at an angle ----
const NIB: [number, number] = [.07, -.5];
const hi = (nib: [number, number], ...p: Pt[]): Stroke => ({ p, nib });
const swath: Draw = (w) => [hi(NIB, [-.17, -.25, .96], [.35 * w, -.3, 1], [.7 * w, -.28, 1.02], [w + .17, -.33, .97])];
const twoPass: Draw = (w) => [hi([.05, -.31], [-.15, -.43, 1], [.5 * w, -.47, 1.03], [w + .2, -.52, 1]), hi([.05, -.3], [w + .1, -.12, 1], [.45 * w, -.05, 1.02], [-.24, -.03, .97])];
const low: Draw = (w) => [hi([.04, -.17], [-.12, .03, 1], [.4 * w, -.02, 1.04], [w + .2, -.06, .94])];
// coloured in, back and forth (the fill on steveruiz.me)
const fill: Draw = (w) => { const step = .4, n = Math.max(3, Math.round((w + .3) / step)), p: Pt[] = [[-.34, -.12, 9]];
  for (let i = 0; i <= n; i++) p.push([i * step + .16, -.8 + cyc([0, .13, -.06, .08, -.03], i), cyc([15, 13, 16], i), 1], [i * step - .22, .16 + cyc([0, -.12, .07, -.05, .04, -.09], i), cyc([17, 15, 18.5, 16], i), 1]);
  p.push([(n + .5) * step + .3, -.62, 8]); return [s(...p)]; };
// ---- arrows: x runs from the note (0) to what it points at (w), y is to the side ----
const head = (w: number, k = 1, a = 0): Stroke => { const h = (x: number, y: number): [number, number] => [w + (x * Math.cos(a) - y * Math.sin(a)) * k, (x * Math.sin(a) + y * Math.cos(a)) * k]; return s([...h(-.46, -.3), 1.8], [...h(-.18, -.13), 2.9], [w, 0, 3.4, 1], [...h(-.2, .14), 3], [...h(-.42, .33), 1.4]); };
// one even bow, b = how far it swings (part of its length). It leaves and lands along the same curve, so the head sits straight on the end
const bow = (w: number, b: number, k: [number, number, number]): Stroke => ({ p: Array.from({ length: 17 }, (_, i): Pt => { const u = i / 16; return [u * w, 4 * b * u * (1 - u) * w, u < .5 ? k[0] + (k[1] - k[0]) * u * 2 : k[1] + (k[2] - k[1]) * (u * 2 - 1)]; }) });
const thick = (q: Stroke, k: number): Stroke => ({ p: q.p.map(([x, y, t, z]) => [x, y, t * k, z] as Pt) });
const lands = (b: number) => -Math.atan(4 * b); // the way a bow is heading when it arrives
// short, two feet from the words (basecamp.com)
const short: Draw = (w) => [bow(w, .1, [1.8, 3, 3.2]), head(w, .9, lands(.1))];
// starts as a hairline and lands heavy (julius.fm)
const heavy: Draw = (w) => [bow(w, .13, [1.4, 4.6, 5]), thick(head(w, 1.15, lands(.13)), 1.45)];
// a long throw, up and over
const long: Draw = (w) => [bow(w, -.23, [1.2, 3.4, 3.2]), head(w, 1, lands(-.23))];
// both ends: these two swap, or belong together. Almost straight
const both: Draw = (w) => [head(0, .9, Math.PI - lands(.025)), bow(w, .025, [3, 3.2, 3]), head(w, .9, lands(.025))];
// a drop: for phones, where the thing is under the words
const drop: Draw = (w) => [bow(w, -.16, [1.4, 3.6, 3.8]), thick(head(w, 1, lands(-.16)), 1.15)];

// ---- beside a block: x runs out from its edge, t and b are its top and bottom ----
const curly: Draw = (_, { t, b }) => { const m = t + (b - t) * .47; return [s([.02, t, 1.6], [.3, t + .08, 2.6], [.38, t + .4, 3], [.37, m - .34, 3], [.46, m - .06, 2.8], [.72, m + .02, 2.2, 1], [.45, m + .12, 2.8], [.36, m + .42, 3], [.4, b - .4, 3], [.3, b - .06, 2.6], [0, b + .04, 1.4])]; };
const square: Draw = (_, { t, b }) => [s([.02, t + .02, 2], [.42, t - .03, 3.2, 1], [.45, (t + b) / 2, 3], [.4, b + .02, 3.2, 1], [-.02, b + .07, 1.4])];

// ---- between two things: x runs from one to the other ----
const dot = (x: number, y: number): Stroke => s([x - .03, y - .02, 6.5], [x + .035, y + .02, 7], [x, y + .03, 6]);
const tie: Draw = (w) => [dot(0, 0), bow(w, .06, [2.6, 2.8, 2.6]), dot(w, 0)];
const cup: Draw = (w) => [s([0, 0, 1.6], [.05 * w + .06, .3, 2.6], [.25 * w, .52, 3.2], [.55 * w, .56, 3.4], [.85 * w, .42, 3], [.97 * w, .2, 2.6], [w, -.04, 1.4])];
// no dots: a plain line
const link: Draw = (w) => [bow(w, .035, [2.4, 3.2, 2.2])];
// ---- signs, each in its own space before the word. One pen for all of them: the same weight, a little lighter only where it lands and lifts.
// Where lines cross close together (the star, the asterisk) they add up to a darker sign, so those two get a slightly finer line ----
const NIBW = 4.4;
const even = (d: Draw, k = 1): Draw => (w, r) => d(w, r).map((q) => ({ p: q.p.map(([x, y, , z], i): Pt => [x, y, q.p.length === 3 && Math.hypot(q.p[2][0] - q.p[0][0], q.p[2][1] - q.p[0][1]) < .12 ? NIBW * 1.35 * k : i === 0 || i === q.p.length - 1 ? NIBW * .8 * k : NIBW * k, z]) }));
const signs: Record<string, Draw> = {
  check: () => [s([-.36, -.36, 4.6], [-.1, -.03, 5.4, 1], [.15, -.42, 5.2], [.43, -.8, 4])],
  cross: () => [s([-.32, -.66, 2.6], [.02, -.32, 3.8], [.34, .04, 1.6]), s([.32, -.72, 2.4], [-.02, -.3, 3.8], [-.38, .02, 1.4])],
  star: () => [s([-0.34, 0.17, 2], [-0.14, -0.43, 3], [0.03, -0.93, 3, 1], [0.16, -0.36, 3], [0.31, 0.14, 3, 1], [-0.09, -0.22, 3], [-0.5, -0.54, 2.8, 1], [0.0, -0.55, 3], [0.52, -0.59, 2.8, 1], [0.11, -0.24, 3], [-0.41, 0.23, 1.3])],
  asterisk: () => [s([.0, -.78, 2.6], [.02, -.42, 3.6], [-.03, -.08, 1.8]), s([-.32, -.6, 2.4], [.02, -.42, 3.6], [.32, -.22, 1.6]), s([.33, -.64, 2.4], [0, -.42, 3.6], [-.34, -.2, 1.5])],
  question: () => [s([-.25, -.62, 2], [-.12, -.84, 3.2], [.14, -.86, 3.6], [.27, -.64, 3.6], [.1, -.42, 3.4], [-.02, -.28, 3.2], [-.02, -.12, 1.8]), dot(-.02, .06)],
  bang: () => [s([.1, -.92, 4.4], [.04, -.56, 3.8], [-.03, -.17, 1.6]), dot(-.06, .05)],
};

const on = (at: Pen['at'], o: Record<string, Draw>, tone?: string): Record<string, Pen> => Object.fromEntries(Object.entries(o).map(([k, draw]) => [k, { draw, at, tone }]));
const out = (d: Draw): Draw => (w, r) => d(w, r).map((q) => ({ p: q.p.map(([x, y, t, z]) => [x + .24, y, t, z] as Pt) }));
export const PENS: Record<string, Pen> = {
  ...on('word', { 'underline-1': scribble, 'underline-2': line, 'underline-3': swipe, 'underline-4': twice }),
  ...on('word', { 'strike-1': dash, 'strike-2': passes, 'strike-3': scratch }, 'ink'),
  ...on('word', { 'write-in-1': caret, 'write-in-2': none }),
  ...on('word', { 'circle-1': loose, 'circle-2': once, 'circle-3': ajar }), ...on('word', { 'circle-4': marker }, 'pink'),
  ...on('word', { 'box-1': crate, 'box-2': pull, 'box-3': corners }),
  ...on('word', { 'highlight-1': swath, 'highlight-2': twoPass, 'highlight-3': low, 'highlight-4': fill }, 'yellow'),
  ...on('line', { 'arrow-1': short, 'arrow-2': heavy, 'arrow-3': long, 'arrow-4': both, 'connector-1': tie, 'connector-3': link }),
  'arrow-5': { draw: drop, at: 'line', gap: .5 },
  'connector-2': { draw: cup, at: 'line', gap: .02 },
  ...on('left', { 'margin-1': out(curly), 'margin-2': out(square) }),
  ...on('before', Object.fromEntries(Object.entries(signs).map(([k, d]) => [k, even(d, k === 'star' ? .8 : k === 'asterisk' ? .9 : 1)]))),
};
for (const k of ['underline-2', 'circle-2', 'circle-3', 'check']) PENS[k].steady = true;
