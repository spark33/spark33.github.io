// A picture from src/data/noted.ts as HTML: the cuts of the screens, and the spots and words that src/annotate draws the pen on.
// scripts/og.mjs renders it. bare: the screens alone, which the pen in src/scripts/strip-play.ts starts from.
import type { Side } from '../data/noted';
type Lang = 'en' | 'ko';
export const fileOf = (file: string, lang: Lang) => file.replace('{en}', lang === 'en' ? '-en' : '');
const px = (n: number) => +n.toFixed(2) + 'px', box = (l: number, t: number, w: number, h: number) => `left:${px(l)};top:${px(t)};width:${px(w)};height:${px(h)}`;

export function noted(side: Side, lang: Lang, [W, H]: readonly [number, number], bare = false): string {
  const { screens, marks, note, by } = side, R = W > 600 ? 12 : 8;
  const shown = screens.map(({ file, wide, at: [l, t, w, h], from: [x, y], scale, name, of }) => {
    const [a, b, c, d] = [l > 0, t > 0, l + w < W, t + h < H]; // a corner on the picture's own edge is square
    return `<div class="scr" style="${box(l, t, w, h)};border-radius:${[a && b, b && c, c && d, d && a].map((r) => (r ? R + 'px' : 0)).join(' ')};background-image:url(${fileOf(file, lang)});background-size:${px(wide / scale)} auto;background-position:${px(-x / scale)} ${px(-y / scale)}"></div>`
      + (name && of ? `<span class="of" style="left:${px(of[0])};top:${px(of[1])};font-size:${px(W > 400 ? 12 : 10)}">${name[lang]}</span>` : '');
  }).join('') + (by ? `<span class="of by" style="right:${px(by.at[0])};top:${px(by.at[1])};font-size:${px(by.size)}">${by.lines[lang].join('<br>')}</span>` : '');
  if (bare) return shown;
  const spots = marks.map(({ pen, on, spot: [x, y, w, h], size = 1 }, i) => {
    const { at: [l, t], from, scale } = screens[on], X = l + (x - from[0]) / scale, Y = t + (y - from[1]) / scale, ww = w / scale, hh = h / scale, id = i ? '' : ' id="spot"', em = note.size * size;
    if (pen === 'margin-2') return `<i class="spot"${id} data-pen="${pen}" style="${box(X - 4, Y, 1, hh)}"></i>`;
    if (pen === 'underline-2') return `<i class="spot"${id} data-pen="${pen}" style="${box(X, Y, ww, hh)}"></i>`;
    // round a thing: the pen goes by the size of the type, so the spot is as high as a line of it. The arrow stops a little outside the ring
    const mid = Y + hh / 2, o = .36 * em, to = note.aim ? box(X + ww / 2 + note.aim[0], mid + note.aim[1], 1, 1) : box(X - o, mid - .62 * em, ww + 2 * o, 1.24 * em);
    return `<i class="spot" data-pen="${pen}" style="font-size:${px(em)};${box(X, mid - .35 * em, ww, .7 * em)}"></i>` + (i ? '' : `<i class="spot" id="spot" style="${to}"></i>`);
  }).join('');
  const arrow = note.arrow ? ` arrow-1" data-to="#spot" data-from="${note.arrow[0]}" data-at="${note.arrow[1]}"${note.arrow[2] ? ' data-flip' : ''}` : '"';
  return `${shown}${spots}<span class="n" data-pen="note-1${arrow} style="left:${px(note.at[0])};top:${px(note.at[1])};font-size:${px(note.size)}">${note.lines[lang].join('<br>')}</span>`;
}
