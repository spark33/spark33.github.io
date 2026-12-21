// Sean's hand on the page (site v2, 2026-12-21), ported from prototypes/seanpark-site/site.js:
// - hand marks (.mk[data-mark]) and arrows ([data-arrow-to]) drawn as SVG strokes, once, the first time they're on
//   screen. data-weight="marker|pen" on a mark, or a .t-marker/.t-pen note, sets the stroke (4px / 1.5px).
//   Generators are the design system's (prototypes/seanpark-ds/index.html).
// - the lens (.lensfig): a real Baze screen peeled interface -> spec -> code -> system; press, drag, arrow keys
// - the whiteboard (.wb): the asks arrive and point at the one answer, finished by 1.2s, once
// ?still=1 or reduced motion: everything shows in its finished state. Runs on every page (Astro swaps pages in place).
import { everyPage, onLeave } from './site';

const NS = 'http://www.w3.org/2000/svg';
type El = HTMLElement & { _arrow?: SVGSVGElement; _base?: string };

function rng(seed: number) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function smooth(pts: number[][]) {
  const p = [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${p[1][0].toFixed(1)} ${p[1][1].toFixed(1)}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, e] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}
function line(x0: number, y0: number, x1: number, y1: number, r: () => number, wob: number) {
  const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 36)), pts: number[][] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (i && i < n ? (r() - .5) * wob : 0)]); }
  return smooth(pts);
}
const GEN: Record<string, (w: number, h: number, r: () => number) => string> = {
  circle(w, h, r) {
    const px = 6 + Math.min(5, h * .1), py = 2 + Math.min(4, h * .07), cx = w / 2, cy = h / 2, rx = w / 2 + px, ry = h / 2 + py, pts: number[][] = [], n = 64;
    const a0 = -160 + r() * 20, sweep = 360 * (1.07 + r() * .05), ph = r() * 6, e = .62;
    const sp = (v: number) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = (a0 + sweep * t) * Math.PI / 180, g = 1 + .05 * t;
      pts.push([cx + rx * g * (1 + .02 * Math.sin(3 * a + ph)) * sp(Math.cos(a)), cy + ry * g * (1 + .04 * Math.sin(2 * a + ph)) * sp(Math.sin(a)) + t * 2]);
    }
    return smooth(pts);
  },
  underline: (w, h, r) => line(-3, h * .9 + r() * 2, w + 4, h * .88 + r() * 2, r, 2.4),
  strike: (w, h, r) => line(-1, h * .58 + 1, w + 2, h * .52 - 1, r, 1.6),
  highlight: (w, h, r) => line(-4, h * .56 + r(), w + 4, h * .52, r, 1.2),
  bracket(w, h, r) {
    const x = w + 14, k = 9, m = h / 2, j = () => (r() - .5) * 1.6;
    return `M${x} ${-2}C${x + k * .7} ${-2} ${x + k} ${2} ${x + k + j()} ${10}L${x + k + j()} ${m - 10}C${x + k} ${m - 3} ${x + k + 4} ${m} ${x + k + 9} ${m}C${x + k + 4} ${m} ${x + k} ${m + 3} ${x + k + j()} ${m + 10}L${x + k + j()} ${h - 10}C${x + k} ${h - 2} ${x + k * .7} ${h + 2} ${x} ${h + 2}`;
  },
};
const P = 28;
const still = () => document.documentElement.classList.contains('still');

function fitMark(host: El) {
  const type = host.dataset.mark!, r = rng(+(host.dataset.seed || 1)), w = host.offsetWidth, h = host.offsetHeight;
  if (!w || !GEN[type]) return;
  let s = host.querySelector(':scope > svg.mark') as SVGSVGElement | null;
  if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('aria-hidden', 'true'); s.appendChild(document.createElementNS(NS, 'path')); host.appendChild(s); }
  host._base = 'mark mark--' + type + (host.dataset.weight ? ' w-' + host.dataset.weight : '');
  s.setAttribute('class', host._base + (host.dataset.drawn || still() ? '' : ' pending'));
  s.style.left = -P + 'px'; s.style.top = -P + 'px';
  s.setAttribute('width', String(w + 2 * P)); s.setAttribute('height', String(h + 2 * P));
  s.setAttribute('viewBox', `${-P} ${-P} ${w + 2 * P} ${h + 2 * P}`);
  const path = s.firstChild as SVGPathElement;
  path.setAttribute('d', GEN[type](w, h, r)); path.setAttribute('pathLength', '1');
  if (type === 'highlight') path.style.strokeWidth = (h * .62).toFixed(1) + 'px';
}
function fitArrow(note: El) {
  const layer = note.closest('.mk-layer') as HTMLElement | null, target = document.querySelector(note.dataset.arrowTo!) as HTMLElement | null;
  if (!layer || !target) return;
  let s = layer.querySelector(':scope > svg.arrows') as SVGSVGElement | null;
  if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'arrows'); s.setAttribute('aria-hidden', 'true');
    Object.assign(s.style, { position: 'absolute', left: '0', top: '0', overflow: 'visible', pointerEvents: 'none', width: '100%', height: '100%' }); layer.appendChild(s); }
  let g = note._arrow;
  if (!g || !g.isConnected) { g = document.createElementNS(NS, 'svg'); g.setAttribute('overflow', 'visible'); g.appendChild(document.createElementNS(NS, 'path')); s.appendChild(g); note._arrow = g; }
  const L = layer.getBoundingClientRect(), a = note.getBoundingClientRect(), b = target.getBoundingClientRect();
  if (!a.width || !b.width) { g.style.display = 'none'; return; }
  g.style.display = '';
  const side = (rc: DOMRect, sd: string, gap: number) => ({ left: [rc.left - gap, rc.top + rc.height / 2], right: [rc.right + gap, rc.top + rc.height / 2], top: [rc.left + rc.width / 2, rc.top - gap], bottom: [rc.left + rc.width / 2, rc.bottom + gap] } as Record<string, number[]>)[sd];
  const ph = matchMedia('(max-width:767px)').matches;
  const [x0, y0] = side(a, (ph && note.dataset.fromPhone) || note.dataset.from || 'left', 8), [x1, y1] = side(b, (ph && note.dataset.atPhone) || note.dataset.at || 'right', 10);
  const sx = x0 - L.left, sy = y0 - L.top, ex = x1 - L.left, ey = y1 - L.top;
  const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy) || 1, bend = (+(note.dataset.bend || 1)) * .22 * len;
  const cx = (sx + ex) / 2 - dy / len * bend, cy = (sy + ey) / 2 + dx / len * bend;
  const ang = Math.atan2(ey - cy, ex - cx), hl = 13, spread = .5;
  const h1 = [ex - hl * Math.cos(ang - spread), ey - hl * Math.sin(ang - spread)], h2 = [ex - hl * Math.cos(ang + spread), ey - hl * Math.sin(ang + spread)];
  const path = g.firstChild as SVGPathElement;
  path.setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}M${h1[0].toFixed(1)} ${h1[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}`);
  path.setAttribute('pathLength', '1');
  const wt = note.closest('.t-pen') ? ' w-pen' : note.closest('.t-marker') ? ' w-marker' : '';
  note._base = 'mark mark--arrow' + wt + (note.dataset.tone ? ' tone-' + note.dataset.tone : '');
  g.setAttribute('class', note._base + (note.dataset.drawn || still() ? '' : ' pending'));
}
const fitAll = () => {
  document.querySelectorAll<El>('.mk[data-mark]').forEach(fitMark);
  document.querySelectorAll<El>('[data-arrow-to]').forEach(fitArrow);
};

function lens(fig: HTMLElement) {
  const stage = fig.querySelector<HTMLElement>('.stage'), lens = fig.querySelector<HTMLElement>('.lens'), btns = [...fig.querySelectorAll<HTMLButtonElement>('.layers button')];
  if (!stage || !lens) return;
  const names = JSON.parse(fig.dataset.names || '[]') as string[], ko = document.documentElement.lang === 'ko';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let layer = +(stage.dataset.layer || 0), cx: number | null = null, cy: number | null = null, raf = 0, tx = 0, ty = 0;
  const followers = () => [...document.querySelectorAll<El>('[data-arrow-to]')].filter((n) => { const t = document.querySelector(n.dataset.arrowTo!); return t && (t === lens || lens.contains(t)); });
  function place(x: number, y: number) {
    const sw = stage!.offsetWidth, sh = stage!.offsetHeight, r = lens!.offsetWidth / 2;
    cx = Math.max(r * .4, Math.min(sw - r * .4, x)); cy = Math.max(r * .4, Math.min(sh - r * .4, y));
    stage!.style.setProperty('--x', (cx - r) + 'px'); stage!.style.setProperty('--y', (cy - r) + 'px');
    followers().forEach(fitArrow);
  }
  function label() {
    const n = names[layer] || '';
    lens!.setAttribute('aria-label', ko ? `렌즈: ${n} 레이어. 누르면 한 겹 ${layer === 3 ? '처음으로' : '더 아래로'}, 화살표 키로 옮겨요.` : `Lens on the ${n} layer. Press to look one layer ${layer === 3 ? 'back up to the interface' : 'deeper'}. Arrow keys move it.`);
  }
  function setLayer(next: number, animate = true) {
    const prev = layer; layer = (next + 4) % 4;
    const out = stage!.querySelector<HTMLElement>('.L' + prev)!, inn = stage!.querySelector<HTMLElement>('.L' + layer)!;
    stage!.dataset.layer = String(layer);
    btns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.l! === layer)));
    label();
    if (!animate || reduce.matches || still() || prev === layer) return;
    const o = { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' };
    if (layer > prev) { out.style.zIndex = '2'; out.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.06)' }], o); setTimeout(() => (out.style.zIndex = ''), 260); }
    else { inn.style.zIndex = '2'; inn.animate([{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }], o); setTimeout(() => (inn.style.zIndex = ''), 260); }
  }
  setLayer(layer, false);
  btns.forEach((b) => b.addEventListener('click', () => setLayer(+b.dataset.l!)));
  const local = (e: PointerEvent | MouseEvent) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; [tx, ty] = local(e); if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(tx, ty); }); });
  let drag: { x: number; y: number; moved: boolean } | null = null;
  lens.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: false }; lens.setPointerCapture(e.pointerId); });
  lens.addEventListener('pointermove', (e) => { if (!drag || e.pointerType === 'mouse') return; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true; if (drag.moved) { const [x, y] = local(e); place(x, y); } });
  lens.addEventListener('pointerup', () => { if (drag && !drag.moved) setLayer(layer + 1); drag = null; });
  stage.addEventListener('click', (e) => { if (lens.contains(e.target as Node)) return; const [x, y] = local(e); place(x, y); });
  lens.addEventListener('keydown', (e) => {
    const st = e.shiftKey ? 64 : 24, k = ({ ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] } as Record<string, number[]>)[e.key];
    if (k) { e.preventDefault(); if (cx == null || cy == null) { const b = lens.getBoundingClientRect(), s = stage.getBoundingClientRect(); cx = b.left - s.left + b.width / 2; cy = b.top - s.top + b.height / 2; } place(cx + k[0], cy + k[1]); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLayer(layer + 1); }
  });
  const reset = () => { stage.style.removeProperty('--x'); stage.style.removeProperty('--y'); cx = cy = null; };
  addEventListener('resize', reset); onLeave(() => removeEventListener('resize', reset));
}

function whiteboard(wb: HTMLElement) {
  const restart = (el: SVGElement, base: string, delay: number) => { el.setAttribute('class', base); el.getBoundingClientRect(); el.style.setProperty('--delay', delay + 'ms'); el.setAttribute('class', base + ' draw'); };
  function play() {
    wb.classList.remove('play'); wb.getBoundingClientRect(); wb.classList.add('armed', 'play');
    let i = 0;
    wb.querySelectorAll<El>('[data-seq][data-arrow-to]').forEach((n) => { n.dataset.drawn = '1'; if (n._arrow && n.offsetWidth) restart(n._arrow, n._base!, 300 + 80 * i++); });
    wb.querySelectorAll<El>('.mk[data-seq]').forEach((h) => { h.dataset.drawn = '1'; const s = h.querySelector<SVGSVGElement>(':scope > svg.mark'); if (s && h.offsetWidth) restart(s, h._base!, 600); });
  }
  if (still()) return;
  wb.classList.add('armed');
  const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .6 });
  o.observe(wb); onLeave(() => o.disconnect());
}

let started = false;
export function initHand() {
  if (started) return; started = true;
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(fitAll, 120); });
  document.fonts.addEventListener?.('loadingdone', () => requestAnimationFrame(fitAll));
  everyPage(() => {
    const q = new URLSearchParams(location.search);
    if (q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('still');
    // draw once, the first time a mark is on screen
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const h = e.target as El; io.unobserve(h);
      if (h.dataset.drawn) return;
      h.dataset.drawn = '1';
      const s = h.matches('[data-arrow-to]') ? h._arrow : h.querySelector<SVGSVGElement>(':scope > svg.mark');
      if (s) { s.classList.remove('pending'); s.classList.add('draw'); }
    }), { threshold: .9, rootMargin: '0px 0px -10% 0px' });
    onLeave(() => io.disconnect());
    document.querySelectorAll<HTMLElement>('.lensfig').forEach(lens);
    document.querySelectorAll<HTMLElement>('.wb').forEach(whiteboard);
    fitAll();
    requestAnimationFrame(fitAll);
    document.fonts.ready.then(() => requestAnimationFrame(fitAll));
    if (!still()) document.querySelectorAll('.mk[data-mark]:not([data-seq]), [data-arrow-to]:not([data-seq])').forEach((h) => io.observe(h));
    (window as any).__site = { fitAll, still: still() };
  });
}
