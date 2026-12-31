// A picture from src/data/noted.ts as HTML: the cut of the screen, and the spots and words that src/annotate draws the pen on, in the pen's order.
// scripts/og.mjs renders it. bare: the screen alone, which the pen in src/scripts/strip-play.ts starts from.
import type { Each, Side } from '../data/noted';
type Lang = 'en' | 'ko';
export const pick = <T>(v: Each<T>, lang: Lang): T => (v && typeof v === 'object' && 'en' in v ? v[lang] : v) as T;
export const fileOf = (file: Side['screen']['file'], lang: Lang) => pick(file, lang).replace('{en}', lang === 'en' ? '-en' : '');
const px = (n: number) => +n.toFixed(2) + 'px', box = (l: number, t: number, w: number, h: number) => `left:${px(l)};top:${px(t)};width:${px(w)};height:${px(h)}`;

export function noted({ screen, pen, by }: Side, lang: Lang, [W, H]: readonly [number, number], bare = false): string {
  const { file, wide, at: [l, t, w, h], from: [x, y], scale } = screen, R = W > 600 ? 12 : 8, [a, b, c, d] = [l > 0, t > 0, l + w < W, t + h < H]; // a corner on the picture's own edge is square
  const shown = `<div class="scr" style="${box(l, t, w, h)};border-radius:${[a && b, b && c, c && d, d && a].map((r) => (r ? R + 'px' : 0)).join(' ')};background-image:url(${fileOf(file, lang)});background-size:${px(wide / scale)} auto;background-position:${px(-x / scale)} ${px(-y / scale)}"></div>`
    + (by ? `<span class="by" style="right:${px(by.at[0])};top:${px(by.at[1])};font-size:${px(by.size)}">${by.lines[lang].join('<br>')}</span>` : '');
  if (bare) return shown;
  const X = (n: number) => l + (n - x) / scale, Y = (n: number) => t + (n - y) / scale, end = (id: string, p: number, q: number) => `<i class="spot" id="${id}" style="${box(p, q, 1, 1)}"></i>`;
  const on = W > 600 && !screen.dark ? ' on' : ''; // what the pen puts on the screen itself, on a card
  return shown + pen.map((s, i) => {
    const id = `to-${i}`;
    if ('ring' in s) { // the kit's oval stands 1.2em high and .27em out at each side, so the ring that's wanted gives the size of the type
      const [rx, ry, rw, rh] = pick(s.ring, lang), em = rh / scale / 1.2;
      return `<i class="spot${on}" data-pen="circle-${s.open ? 3 : 2}" style="font-size:${px(em)};${box(X(rx) + .27 * em, Y(ry + rh / 2) - .35 * em, rw / scale - .54 * em, .7 * em)}"></i>`;
    }
    if ('line' in s) { const [[p, q], [p2, q2]] = s.line; return end(id, X(p2), Y(q2)) + `<i class="spot${on}" data-pen="connector-3" data-to="#${id}" data-from="right" data-at="left" data-flip style="font-size:${px(W < 400 ? 18 : 25)};${box(X(p), Y(q), 1, 1)}"></i>`; }
    const [p, q] = pick(s.at, lang), over = p > l && p < l + w && q > t && q < t + h;
    return (s.arrow ? end(id, ...s.arrow[1]) : '') + `<span class="n${over ? on : ''}" data-pen="note-1${s.arrow ? ` arrow-1" data-to="#${id}" data-from="${s.arrow[0]}` : ''}" style="left:${px(p)};top:${px(q)};font-size:${px(pick(s.size, lang))}">${pick(s.say, lang).join('<br>')}</span>`;
  }).join('');
}
