// The drawing in "Finding use cases in the data model": a product's nouns in boxes and the verbs on the lines between them, before
// any grid. In the Markdown it's one line, <figure class="model">, and the SVG of the Spotify model is drawn here at build time.
// The nouns and lines are the ones in the piece: every direct relationship in its grid (a Blend is two users' plays, so it runs
// through Play), the lines its text describes (a play, a track in an album or a playlist, the inferred line it says it draws dashed),
// and Artist makes Album, which the grid's "new releases" rests on. A new line here needs a row or a sentence there.
// Nouns are ink; lines and verbs are the pen; the one circle is the noun the next sentence is about (DESIGN.md, rule 11).
// Two layouts, because the lines have to stay readable: wide, and tall for phones and narrow tablets (site.css picks one).
import type { Lang } from '../i18n';

type Pt = [number, number];
/** Where a line leaves and lands: a side of the box (l r t b), and how far along that side (-1 to 1). */
type End = [side: 'l' | 'r' | 't' | 'b', along?: number];
interface Line { from: string; to: string; verb: string; dashed?: true }
/** bend: how far the middle of the line swings out, px; c: a loop's two control points, from its two ends; at: where the verb sits
 *  along the line (0 to 1); off: how far from that point. */
interface Run { a: End; b: End; bend?: number; c?: [Pt, Pt]; at?: number; off?: Pt }
/** own: a box as wide as its name needs. */
interface Layout { w: number; h: number; top: number; box: [number, number]; own?: Record<string, number>; at: Record<string, Pt>; runs: Run[] }

export const NOUNS: Record<Lang, Record<string, string>> = {
  en: { user: 'User', track: 'Track', play: 'Play', artist: 'Artist', album: 'Album', playlist: 'Playlist', device: 'Device', plan: 'Plan', session: 'Session' },
  ko: { user: '사용자', track: '곡', play: '재생', artist: '아티스트', album: '앨범', playlist: '플레이리스트', device: '기기', plan: '요금제', session: '세션' },
};
const lines = (v: string[]): Line[] => ([['user', 'track'], ['user', 'play'], ['play', 'track'], ['user', 'artist'], ['artist', 'album'], ['track', 'album'], ['user', 'playlist'],
  ['track', 'playlist'], ['device', 'track'], ['plan', 'user'], ['user', 'session'], ['user', 'user'], ['track', 'track']] as const)
  .map(([from, to], i) => ({ from, to, verb: v[i], ...(i === 12 ? { dashed: true as const } : {}) }));
export const LINES: Record<Lang, Line[]> = {
  en: lines(['likes', 'presses', 'is of', 'follows', 'makes', 'is in', 'edits', 'is in', 'has', 'covers', 'is in', 'follows', 'is like']),
  ko: lines(['좋아한다', '누른다', '기록한다', '팔로우한다', '낸다', '들어 있다', '편집한다', '들어 있다', '담고 있다', '묶는다', '참여한다', '팔로우한다', '비슷하다']),
};
// what a screen reader hears: the same lines as sentences
const SAY: Record<Lang, string> = {
  en: 'Spotify drawn as nouns in boxes with a verb on each line between them. User likes Track. User presses Play. Play is of Track. User follows Artist. User follows User. User edits Playlist. User is in Session. Plan covers User. Artist makes Album. Track is in Album. Track is in Playlist. Device has Track. Dashed: Track is like Track. Play is circled.',
  ko: '스포티파이를 상자에 든 명사와 그 사이 선에 적은 동사로 그린 그림. 사용자가 곡을 좋아한다. 사용자가 재생을 누른다. 재생이 곡을 기록한다. 사용자가 아티스트를 팔로우한다. 사용자가 사용자를 팔로우한다. 사용자가 플레이리스트를 편집한다. 사용자가 세션에 참여한다. 요금제가 사용자를 묶는다. 아티스트가 앨범을 낸다. 곡이 앨범에 들어 있다. 곡이 플레이리스트에 들어 있다. 기기가 곡을 담고 있다. 점선: 곡이 곡과 비슷하다. 재생에 동그라미가 쳐져 있다.',
};

// the runs follow the order of the lines above
const WIDE: Layout = {
  w: 958, h: 542, top: 5, box: [124, 60],
  at: { artist: [276, 36], album: [780, 36], plan: [64, 276], user: [276, 276], play: [528, 276], track: [780, 276], session: [276, 516], playlist: [528, 516], device: [780, 516] },
  runs: [
    { a: ['t', .55], b: ['t', -.55], bend: -112 },
    { a: ['r'], b: ['l'], off: [0, -25] },
    { a: ['r'], b: ['l'], off: [0, -25] },
    { a: ['t', -.2], b: ['b', -.2] },
    { a: ['r'], b: ['l'] },
    { a: ['t', .2], b: ['b', .2] },
    { a: ['b', .55], b: ['l', -.2], bend: 24 },
    { a: ['b', -.55], b: ['r', -.2], bend: -24 },
    { a: ['t', .2], b: ['b', .2] },
    { a: ['r'], b: ['l'], off: [0, -25] },
    { a: ['b', -.2], b: ['t', -.2] },
    { a: ['l', .5], b: ['b', -.75], c: [[-96, 30], [-60, 112]] },
    { a: ['r', -.5], b: ['r', .5], c: [[90, -46], [90, 46]] },
  ],
};
const TALL: Layout = {
  w: 348, h: 712, top: 1, box: [88, 44], own: { playlist: 106 },
  at: { plan: [46, 24], session: [304, 24], user: [185, 130], artist: [46, 262], playlist: [295, 262], play: [185, 336], album: [46, 454], track: [185, 548], device: [185, 690] },
  runs: [
    { a: ['b', -.6], b: ['t', -.6], bend: 38, at: .66 },
    { a: ['b'], b: ['t'], at: .62, off: [5, 0] },
    { a: ['b'], b: ['t'] },
    { a: ['l', .3], b: ['t'], bend: 20 },
    { a: ['b'], b: ['t'] },
    { a: ['l'], b: ['b'], bend: -20 },
    { a: ['r', .3], b: ['t'], bend: -20 },
    { a: ['r'], b: ['b', .2], bend: 34 },
    { a: ['t'], b: ['b'] },
    { a: ['b'], b: ['l', -.3], bend: 16 },
    { a: ['r', -.3], b: ['b'], bend: 16 },
    { a: ['t', -.35], b: ['t', .35], c: [[-22, -62], [22, -62]] },
    { a: ['l', .5], b: ['b', -.5], c: [[-96, 22], [-44, 72]], off: [-14, 0] },
  ],
};

const f = (n: number) => String(+n.toFixed(1));
/** About how wide a word is in the hand at 24px (Shantell Sans, IM혜민체): enough to size the gap in a line. */
const wide = (word: string) => [...word].reduce((n, c) => n + (/[가-힣]/.test(c) ? 20 : /[il ]/.test(c) ? 7 : /[mw]/.test(c) ? 19 : 13), 0);
const GAP = 4, RING = 16; // px between a line's end and its box, or the marker circle around it
function end([side, along = 0]: End, L: Layout, k: string): Pt {
  const [x, y] = L.at[k], w = L.own?.[k] ?? L.box[0], h = L.box[1], s = side === 'l' || side === 't' ? -1 : 1, g = k === 'play' ? RING + GAP : GAP;
  return side === 'l' || side === 'r' ? [x + s * (w / 2 + g), y + along * h / 2] : [x + along * w / 2, y + s * (h / 2 + g)];
}
/** The marker circle around a box, as the site's hand draws it (src/scripts/hand.ts, GEN.circle): a little open and past its start. */
function circle([cx, cy]: Pt, rx: number, ry: number): string {
  const p: Pt[] = [], n = 40, pw = (v: number) => Math.sign(v) * Math.abs(v) ** .62;
  for (let i = 0; i <= n; i++) { const t = i / n, a = (-150 + 392 * t) * Math.PI / 180, g = 1 + .05 * t; p.push([cx + rx * g * (1 + .02 * Math.sin(3 * a + 1)) * pw(Math.cos(a)), cy + ry * g * (1 + .04 * Math.sin(2 * a + 1)) * pw(Math.sin(a)) + t * 2]); }
  const q = [p[0], ...p, p[p.length - 1]];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 1; i < q.length - 2; i++) { const [a, b, c, e] = [q[i - 1], q[i], q[i + 1], q[i + 2]]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map(f).join(' ')}`; }
  return d;
}

function draw(L: Layout, lang: Lang, cls: string): string {
  const [bw, bh] = L.box, strokes: string[] = [], verbs: string[] = [];
  LINES[lang].forEach((l, i) => {
    const r = L.runs[i], [ax, ay] = end(r.a, L, l.from), [bx, by] = end(r.b, L, l.to);
    // one cubic for every line: a loop brings its own control points, the rest swing out by the same amount at a quarter and three quarters
    let c1: Pt, c2: Pt;
    if (r.c) { c1 = [ax + r.c[0][0], ay + r.c[0][1]]; c2 = [bx + r.c[1][0], by + r.c[1][1]]; }
    else { const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, k = (r.bend || 0) * 4 / 3, mx = dy / len * k, my = -dx / len * k; c1 = [ax + dx / 4 - mx, ay + dy / 4 - my]; c2 = [ax + dx * 3 / 4 - mx, ay + dy * 3 / 4 - my]; }
    const ang = Math.atan2(by - c2[1], bx - c2[0]), hl = 11, tip = (s: number) => `${f(bx - hl * Math.cos(ang + s))} ${f(by - hl * Math.sin(ang + s))}`;
    strokes.push(`<path${l.dashed ? ' class="inferred"' : ''} d="M${f(ax)} ${f(ay)}C${[...c1, ...c2, bx, by].map(f).join(' ')}"/><path d="M${tip(-.5)}L${f(bx)} ${f(by)}L${tip(.5)}"/>`);
    const t = r.at ?? .5, u = 1 - t, at = (k: 0 | 1) => u ** 3 * [ax, ay][k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * [bx, by][k];
    // the line opens for its verb: a patch of the page's white behind it, as wide as the word is in the hand
    const x = at(0) + (r.off?.[0] || 0), y = at(1) + (r.off?.[1] || 0), vw = wide(l.verb) + 14;
    verbs.push(`<rect x="${f(x - vw / 2)}" y="${f(y - 14)}" width="${f(vw)}" height="28"/><text x="${f(x)}" y="${f(y)}" dy=".32em">${l.verb}</text>`);
  });
  const boxes = Object.entries(L.at).map(([k, [x, y]], _i, _all, w = L.own?.[k] ?? bw) => `<rect x="${x - w / 2}" y="${y - bh / 2}" width="${w}" height="${bh}" rx="6"/><text x="${x}" y="${y}" dy=".35em">${NOUNS[lang][k]}</text>`);
  return `<svg class="${cls}" viewBox="1 ${L.top} ${L.w} ${L.h}" role="img" aria-label="${SAY[lang]}"><g class="lines">${strokes.join('')}</g><g class="verbs" font-size="24">${verbs.join('')}</g><g class="nouns" font-size="18">${boxes.join('')}</g><path class="ring" d="${circle(L.at.play, bw / 2 + 11, bh / 2 + 10)}"/></svg>`;
}

/** Fills every <figure class="model"> in a piece's HTML. */
export const models = (html: string, lang: Lang) =>
  html.replace(/(<figure class="model")[^>]*>/g, (_, tag) => `${tag}>${draw(WIDE, lang, 'm-wide')}${draw(TALL, lang, 'm-tall')}`);

/** The same drawing in words, for the Markdown a piece is also published as (src/lib/llms.ts). */
export const modelsAsText = (md: string, lang: Lang = 'en') => md.replace(/<figure class="model">/g, `$&\n<p>${SAY[lang]}</p>`);
