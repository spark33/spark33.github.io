// Handwritten marks on real words. One way to call it:
//   <span data-pen="underline-3">one account</span>
//   <span data-pen="note-2 arrow-2" data-to="#menu">pick any model</span>       a note, and an arrow from it to #menu
//   <del aria-hidden="true" data-pen="strike-2">FactChat</del><ins data-pen="write-in-2"><span>Baze</span></ins>
// Options: data-tone (blue, ink, pink, green, yellow), data-flip (an arrow bends the other way, a margin mark goes on the right),
// data-from / data-at (which side an arrow leaves and lands on: left, right, top, bottom), data-delay (ms, to draw after another mark).
// data-from-phone / data-at-phone: the same under 768px. data-at="frame": it stops on the top edge of the picture its spot is on, right over the spot.
// annotate(root) draws everything under root once, when it's first on screen, and keeps it fitted. Reduced motion, or class "still" on
// <html>: it's just there. Without script, annotate.css shows a plain underline, strike or highlight instead.
import { PENS, type Pt, type Room, type Stroke } from './pens';

const NS = 'http://www.w3.org/2000/svg';
type XY = [number, number];
interface Dot { x: number; y: number; r: number; t: number; hard: boolean } // t: ms after the mark starts
interface Line { dots: Dot[]; nib?: XY; path: SVGPathElement }
interface Mark { host: HTMLElement; svg: SVGSVGElement[]; lines: Line[]; ms: number; drawn: boolean; raf: number; late?: boolean; refit: () => void } // late: the page moved while it was being drawn
type Side = 'left' | 'right' | 'top' | 'bottom';

const f = (n: number) => n.toFixed(1);
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

// a pen's line doesn't grow with the type: 64px type gets the drawn width, 16px type about two thirds of it
const weight = (em: number) => .64 + .36 * clamp((em - 16) / 48, 0, 1.4);

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// points (px) to a run of dots: a smooth curve through them, the pressure eased from one to the next, the pen slowing where it turns
function ink(p: Pt[]): Dot[] {
  const runs: Pt[][] = [[p[0]]], out: Dot[] = []; let t = 0;
  p.slice(1).forEach((q, i) => { runs[runs.length - 1].push(q); if (q[3] && i < p.length - 2) runs.push([q]); });
  runs.forEach((run) => {
    const k = [run[0], ...run, run[run.length - 1]], first = out.length;
    for (let i = 1; i < k.length - 2; i++) {
      const [a, b, c, d] = [k[i - 1], k[i], k[i + 1], k[i + 2]], l = dist(b, c), n = Math.max(3, Math.ceil(l / 2));
      // a curve that never swings wider than the points ask for (centripetal), however unevenly they're spaced
      const [d1, d2, d3] = [dist(a, b) ** .5, l ** .5, dist(c, d) ** .5];
      const into = (q: 0 | 1) => d1 ? c[q] - b[q] + d2 * ((b[q] - a[q]) / d1 - (c[q] - a[q]) / (d1 + d2)) : c[q] - b[q];
      const from = (q: 0 | 1) => d3 ? c[q] - b[q] + d2 * ((d[q] - c[q]) / d3 - (d[q] - b[q]) / (d2 + d3)) : c[q] - b[q];
      for (let j = i > 1 ? 1 : 0; j <= n; j++) {
        const u = j / n, at = (q: 0 | 1) => { const m = into(q), k = from(q); return b[q] + m * u + (3 * (c[q] - b[q]) - 2 * m - k) * u * u + (2 * (b[q] - c[q]) + m + k) * u ** 3; };
        out.push({ x: at(0), y: at(1), r: (b[2] + (c[2] - b[2]) * u * u * (3 - 2 * u)) / 2, t: 0, hard: j === 0 });
      }
    }
    for (let i = first + 1, n = out.length; i < n; i++) { const e = Math.min(i - first, n - i) / (n - first); t += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y) * (1 + 1.6 * (1 - Math.min(1, e * 5))); out[i].t = t; }
    if (first) out[first].t = out[first - 1].t;
  });
  return out;
}
// the line up to the nth dot, as one outline per run with round ends (a nib keeps its flat ones)
function outline({ dots, nib }: Line, n = dots.length): string {
  let d = '';
  const disc = ({ x, y, r }: Dot) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
  for (let a = 0; a < n;) {
    let b = a + 1; while (b < n && !dots[b].hard) b++;
    const L: string[] = [], R: string[] = [];
    for (let i = a; i < b; i++) {
      const q = dots[i], u = dots[Math.max(a, i - 1)], v = dots[Math.min(b - 1, i + 1)], l = Math.hypot(v.x - u.x, v.y - u.y) || 1;
      const nx = nib ? nib[0] * q.r : -(v.y - u.y) / l * q.r, ny = nib ? nib[1] * q.r : (v.x - u.x) / l * q.r;
      L.push(`${f(q.x + nx)} ${f(q.y + ny)}`); R.unshift(`${f(q.x - nx)} ${f(q.y - ny)}`);
      if (!nib) { const w = dots[Math.max(a, i - 1)]; if (i === a || i === b - 1 || Math.abs(Math.sin((Math.atan2(v.y - q.y, v.x - q.x) - Math.atan2(q.y - w.y, q.x - w.x)) / 2)) > .16) d += disc(q); }
    }
    if (L.length > 1) d += `M${L.join('L')}L${R.join('L')}Z`;
    a = b;
  }
  return d;
}

// one word can sit on two lines: one box per line, whatever is nested inside it
function linesOf(el: HTMLElement) {
  const out: { l: number; r: number; t: number; b: number }[] = [];
  for (const q of el.getClientRects()) {
    const m = q.top + q.height / 2, same = out.find((o) => m > o.t && m < o.b);
    if (same) { same.l = Math.min(same.l, q.left); same.r = Math.max(same.r, q.right); } else out.push({ l: q.left, r: q.right, t: q.top, b: q.bottom });
  }
  return out.filter((o, _, all) => o.r - o.l > 1 || all.length === 1);
}
const side = (q: DOMRect, s: Side, gap: number): XY => s === 'left' ? [q.left - gap, q.top + q.height / 2] : s === 'right' ? [q.right + gap, q.top + q.height / 2] : s === 'top' ? [q.left + q.width / 2, q.top - gap] : [q.left + q.width / 2, q.bottom + gap];
// the sides that face each other, unless the markup says
function facing(a: DOMRect, b: DOMRect): [Side, Side] {
  if (b.top > a.bottom - 4) return ['bottom', 'top']; if (b.bottom < a.top + 4) return ['top', 'bottom'];
  return b.left > a.left ? ['right', 'left'] : ['left', 'right'];
}

let seq = 0;
const seeds = new WeakMap<Element, number>(); // no two of the same mark come out the same
function place(m: Mark, pens: string[], root: ParentNode) {
  const { host } = m, em = parseFloat(getComputedStyle(host).fontSize), k = weight(em), vw = document.documentElement.clientWidth, tight = parseFloat(getComputedStyle(host).lineHeight) < 1.3 * em ? .72 : 1; // lines close together: an underline stays out of the next one
  if (!seeds.has(host)) seeds.set(host, seq++);
  const seed = seeds.get(host)!, ph = seed * 2.4, tilt = seed ? Math.sin(seed * 5.1) * .008 : 0, wob = seed ? .014 : 0;
  let calm = false; const shake = (p: Pt): Pt => calm ? p : [p[0] + wob * Math.sin(p[1] * 3 + ph), p[1] + tilt * p[0] + wob * Math.sin(p[0] * 2.1 + ph), p[2], p[3]];
  const put: { s: Stroke; to: (p: Pt) => Pt; svg: SVGSVGElement }[] = [];
  m.svg.forEach((s) => s.remove()); m.svg = [];
  const layer = (name: string, line = false) => {
    const s = document.createElementNS(NS, 'svg'), tone = host.dataset.tone || PENS[name].tone || 'blue';
    s.setAttribute('class', `pen pen-${name.replace(/-\d$/, '')} pen-${tone}`); s.setAttribute('aria-hidden', 'true');
    host.append(s); // inside its host, so it goes wherever the words go
    const turn = line ? parseFloat(getComputedStyle(host).rotate) : 0; if (turn) { s.style.rotate = `${-turn}deg`; s.style.transformOrigin = '0 0'; } // a tilted note's line isn't tilted with it
    m.svg.push(s); const q = s.getBoundingClientRect(); return [s, q.left, q.top] as const; // wherever the browser put it, points are measured from there
  };
  for (const name of pens) {
    const pen = PENS[name]; if (pen.steady) calm = true;
    if (pen.at === 'line') {
      for (const id of (host.dataset.to || '').split(',')) {
        const target = id && root.querySelector<HTMLElement>(id.trim()); if (!target) continue;
        const a = host.getBoundingClientRect(), spot = target.getBoundingClientRect(); if (!a.width || !spot.width) continue;
        const says = (k: 'from' | 'at') => (vw < 768 && host.dataset[k + 'Phone']) || host.dataset[k], pic = says('at') === 'frame' && target.parentElement!.querySelector('img, video');
        const b = pic ? new DOMRect(spot.left, pic.getBoundingClientRect().top, spot.width, 0) : spot;
        const gap = (pen.gap ?? .34) * em, [s0, s1] = facing(a, b), from = (says('from') as Side) || s0, [mid, y0] = side(a, from, gap), [x1, y1] = side(b, pic ? 'top' : (says('at') as Side) || s1, gap);
        // under a note, over its picture: there's little height, so it starts near the spot. From the middle it would be long and flat, and run into the words
        const run = 3.2 * em, x0 = pic && from === 'bottom' && Math.abs(x1 - mid) > run ? clamp(x1 - Math.sign(x1 - mid) * run, a.left + .4 * em, a.right - .4 * em) : mid;
        const D = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / D, n = (y1 - y0) / D, up = 'flip' in host.dataset ? -1 : 1, [svg, ox, oy] = layer(name, true);
        for (const s of pen.draw(D / em, { w: 0, t: 0, b: 0 })) put.push({ s, svg, to: ([x, y, t, q]) => [x0 + (x * c - y * up * n) * em - ox, y0 + (x * n + y * up * c) * em - oy, t * k, q] });
      }
    } else if (pen.at === 'left') {
      const q = host.getBoundingClientRect(), right = 'flip' in host.dataset, [svg, ox, oy] = layer(name);
      for (const s of pen.draw(0, { w: q.width / em, t: 0, b: q.height / em })) put.push({ s, svg, to: (p) => { const [x, y, t, z] = shake(p); return [(right ? q.right + x * em : q.left - x * em) - ox, q.top + y * em - oy, t * k, z]; } });
    } else {
      const write = name.startsWith('write-in'), words = write && host.firstElementChild, lines = pen.at === 'before' ? linesOf(host).slice(0, 1) : linesOf(host), block = !write && !host.textContent!.trim(); // a picture or an empty spot on one: the mark goes round all of it
      const [svg, ox, oy] = layer(name);
      const snug = name.startsWith('highlight') && host.closest('[data-on="blue"]') ? [/\S$/.test(host.previousSibling?.textContent || ''), /^\S/.test(host.nextSibling?.textContent || '')] : []; // white words next to it don't show on the yellow: it stops at its own
      lines.forEach((q, i) => {
        const w = (words ? (words as HTMLElement).offsetWidth : q.r - q.l) / em, base = block ? q.b : (q.t + q.b) / 2 + .345 * em;
        const open = lines.length > 1 && !write ? (i === 0 ? 'r' : i === lines.length - 1 ? 'l' : 'lr') : undefined;
        const strokes = pen.draw(w, { w, t: block ? -(q.b - q.t) / em : -.72, b: block ? 0 : .1, open });
        // no room beside the word (a phone's edge): only what hangs over it gets shorter
        const xs = strokes.flatMap((s) => s.p.map((p) => p[0])), L = -Math.min(0, ...xs), R = Math.max(0, ...xs.map((x) => x - w)), rl = (q.l - 5) / em, rr = (vw - q.r - 5) / em;
        const fit = (x: number) => write ? x : x < 0 && L > rl ? x * rl / L : x > w && R > rr ? w + (x - w) * Math.max(0, rr) / R : x;
        for (const s of strokes) { const half = s.nib ? Math.abs(s.nib[0]) : Math.max(...s.p.map((p) => p[2])) * k / 2 / em, lo = snug[0] && i === 0 ? half : -1e3, hi = snug[1] && i === lines.length - 1 ? w - half : 1e3;
          put.push({ s, svg, to: (p) => { const [x, y0, t, z] = shake(p), y = y0 > 0 && name.startsWith('underline') ? y0 * tight : y0; return [q.l + (pen.at === 'before' ? x - .74 : clamp(fit(x), lo, hi)) * em - ox, base + y * em - oy, s.nib ? t : t * k, z]; } }); }
      });
    }
  }
  let at = 0; m.lines = put.map(({ s, to, svg }) => {
    const dots = ink(s.p.map(to)), path = document.createElementNS(NS, 'path'), len = dots[dots.length - 1].t / em, ms = 60 + 30 * len ** .85; // ems travelled, at the speed of a hand
    dots.forEach((q) => { q.t = at + (len ? q.t / em / len : 1) * ms; }); at += ms + 45; // the pen lifts
    if (s.nib) dots.forEach((q) => { q.r *= 2; });
    svg.append(path); return { dots, path, nib: s.nib && [s.nib[0] * em, s.nib[1] * em] as XY };
  });
  const most = 700; if (at > most) m.lines.forEach((l) => l.dots.forEach((q) => { q.t *= most / at; }));
  m.ms = Math.min(at, most);
}
const show = (m: Mark) => m.lines.forEach((l) => l.path.setAttribute('d', outline(l)));
function play(m: Mark, wait: number) {
  cancelAnimationFrame(m.raf); m.lines.forEach((l) => l.path.setAttribute('d', '')); m.drawn = true;
  let t0 = 0; const step = (now: number) => {
    t0 ||= now; const t = now - t0 - wait;
    if (t > 0) m.lines.forEach((l) => { let n = 0; while (n < l.dots.length && l.dots[n].t <= t) n++; if (n > 1) l.path.setAttribute('d', outline(l, n)); });
    if (t < m.ms) m.raf = requestAnimationFrame(step); else { m.raf = 0; if (m.late) { m.late = false; m.refit(); } show(m); }
  };
  m.raf = requestAnimationFrame(step);
}

export interface Annotations { replay(within?: Element): void; fit(): void; stop(): void }
export function annotate(root: Document | HTMLElement = document): Annotations {
  const marks: Mark[] = [], still = document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const host of root.querySelectorAll<HTMLElement>('[data-pen]')) if (host.dataset.pen!.split(' ').some((p) => PENS[p])) {
    const m: Mark = { host, svg: [], lines: [], ms: 0, drawn: still, raf: 0, refit: () => place(m, host.dataset.pen!.split(' ').filter((p) => PENS[p]), root) }; marks.push(m);
  }
  const by = new Map(marks.map((m) => [m.host as Element, m]));
  const fit = () => marks.forEach((m) => { if (m.raf) { m.late = true; return; } m.refit(); if (m.drawn) show(m); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); play(by.get(e.target)!, +(by.get(e.target)!.host.dataset.delay || 0)); } }), { threshold: .9, rootMargin: '0px 0px -10% 0px' });
  let wide = 0, id = 0; const later = () => { cancelAnimationFrame(id); id = requestAnimationFrame(fit); };
  const ro = new ResizeObserver(([e]) => { const w = e.contentRect.width + e.contentRect.height / 1e4; if (w !== wide) { wide = w; later(); } });
  fit(); document.fonts.ready.then(() => { fit(); ro.observe(root instanceof Document ? root.body : root); if (!still) marks.forEach((m) => io.observe(m.host)); });
  document.fonts.addEventListener('loadingdone', later);
  return {
    fit, replay: (within) => { if (!still) marks.forEach((m) => { if (!within || within.contains(m.host)) play(m, +(m.host.dataset.delay || 0)); }); },
    stop: () => { io.disconnect(); ro.disconnect(); document.fonts.removeEventListener('loadingdone', later); marks.forEach((m) => { cancelAnimationFrame(m.raf); m.svg.forEach((s) => s.remove()); }); },
  };
}
