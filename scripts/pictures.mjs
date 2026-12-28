// The two pictures put together from cutouts (scripts/pictures/): the data model's things with its verbs on the lines, and sola's one message. scripts/og.mjs
// draws them twice: 1200×750 for the home's strip, ink on the card gray, and 1200×374 on a share card's blue field. Both are only for pieces that have no real
// screen (DESIGN.md, rule 24). The words come from the pieces: the nouns and verbs from src/lib/model.ts, the time and the lines from sola's own figure.
// All numbers are px in the picture; the files and their licenses are in scripts/pictures/. A cutout: [file, left, top, width, tilt, the point it tilts about]. A line runs from a to b and swings out by `bend`.
const f = (n) => String(+n.toFixed(1));
const cutout = ([file, x, y, w, tilt = 0, about = '50% 50%']) => `<img src="/__pictures/${file}.webp" alt="" style="left:${x}px;top:${y}px;width:${w}px${tilt ? `;rotate:${tilt}deg;transform-origin:${about}` : ''}">`;
const word = (cls, text, [x, y, from]) => `<b class="${cls}${from ? ' from' : ''}" style="left:${x}px;top:${y}px">${text}</b>`; // on its middle, or from its left end beside a line that goes down
function arrow([ax, ay], [bx, by], bend) {
  const len = Math.hypot(bx - ax, by - ay), cx = (ax + bx) / 2 + (by - ay) / len * bend * 2, cy = (ay + by) / 2 - (bx - ax) / len * bend * 2;
  const a = Math.atan2(by - cy, bx - cx), tip = (s) => `${f(bx - 26 * Math.cos(a + s))} ${f(by - 26 * Math.sin(a + s))}`;
  return `<path d="M${ax} ${ay}Q${f(cx)} ${f(cy)} ${bx} ${by}M${tip(-.5)}L${bx} ${by}L${tip(.5)}"/>`;
}

const MODEL = {
  strip: { h: 750,
    cutouts: [['hand-press', -30, -24, 500], ['speaker', 590, 35, 250], ['record', 770, 330, 384], ['cassette', 90, 462, 310, -3]],
    nouns: { user: [96, 386], play: [905, 92], track: [702, 694], playlist: [246, 710] },
    lines: { 'user play': [[335, 196], [578, 150], 26, [428, 74]], 'play track': [[838, 226], [912, 318], 12, [916, 232, true]], 'user track': [[492, 372], [758, 462], 20, [660, 336]], 'user playlist': [[226, 344], [246, 448], 6, [276, 410, true]], 'track playlist': [[762, 590], [420, 584], -18, [592, 522]] } },
  card: { h: 374,
    cutouts: [['hand-press', -24, -26, 460], ['speaker', 556, 24, 240], ['record', 948, 24, 326]],
    nouns: { user: [98, 330], play: [676, 312], track: [866, 330] },
    lines: { 'user play': [[312, 176], [540, 140], 22, [404, 66]], 'play track': [[812, 144], [934, 150], 8, [872, 88]] } },
};
/** nouns and lines are model.ts's own, in one language. bare: the things alone, before the lines are drawn (src/scripts/strip-play.ts). */
export function modelPicture(as, nouns, lines, bare = false) {
  const { h, cutouts, nouns: at, lines: runs } = MODEL[as];
  const verb = (k) => { const l = lines.find((x) => `${x.from} ${x.to}` === k); if (!l) throw new Error(`model.ts has no line from ${k}`); return l.verb; };
  const pen = bare ? '' : `<svg viewBox="0 0 1200 ${h}">${Object.values(runs).map(([a, b, bend]) => arrow(a, b, bend)).join('')}</svg>${Object.entries(runs).map(([k, r]) => word('verb', verb(k), r[3])).join('')}`;
  return [`<div class="cut">${cutouts.map(cutout).join('')}${pen}${Object.entries(at).map(([k, p]) => word('noun', nouns[k], p)).join('')}</div>`, [...Object.keys(at).map((k) => nouns[k]), ...Object.keys(runs).map(verb)]];
}

const MESSAGE = {
  strip: { clock: ['clock', 44, 130, 330], card: ['hand-card', 372, 22, 1250, 24, '26.8% 50%'], text: [440, 178, 58] },
  card: { clock: ['clock', 84, 28, 226], card: ['hand-card', 344, -38, 960, 24, '26.8% 50%'], text: [396, 86, 44] },
};
/** time: when the message comes, which the clock's face shows. says: its lines. bare: the clock alone, before the message is there. */
export function messagePicture(as, time, says, bare = false) {
  if (time !== '9:17') throw new Error(`The clock says 9:17 and sola's message comes at ${time}: make a new clock (scripts/pictures/CREDITS.csv says from what)`);
  const { clock, card, text: [x, y, size] } = MESSAGE[as];
  return [`<div class="cut">${cutout(clock)}${bare ? '' : `${cutout(card)}<p style="left:${x}px;top:${y}px;font-size:${size}px">${says.join('<br>')}</p>`}</div>`, [time, ...says]];
}
