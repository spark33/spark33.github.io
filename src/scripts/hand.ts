// Sean's hand on the page (site v2, 2026-12-21), ported from prototypes/seanpark-site/site.js:
// - hand marks (.mk[data-mark]) and arrows ([data-arrow-to]) drawn as SVG strokes, once, the first time they're on
//   screen. data-weight="marker|pen" on a mark, or a .t-marker/.t-pen note, sets the stroke (4px / 1.5px).
//   Generators are the design system's (prototypes/seanpark-ds/index.html).
// - expandable figures (a.zoom): a click opens the picture at full size in a native <dialog>
// - recordings (a.vplay): a click plays the video in place
// - clips (.clip): a short silent film plays once when it comes into view, with a button to stop it or see it again; one marked "wait" stays a picture until it's pressed
// - the whiteboard (.wb): the asks arrive and point at the one answer, finished by 1.2s, once
// ?still=1 or reduced motion: everything shows in its finished state. Runs on every page (Astro swaps pages in place).
import { EASE, RM, everyPage, onLeave } from './site';
import { client } from '../i18n';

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
  const ph = matchMedia('(max-width:47.99em)').matches;
  const [x0, y0] = side(a, (ph && note.dataset.fromPhone) || note.dataset.from || 'left', 8), [x1, y1t] = side(b, (ph && note.dataset.atPhone) || note.dataset.at || 'right', 10);
  // a note above its figure (phones; an essay's lead picture at every width, data-frame): the arrow stops on the frame's top
  // edge over the target instead of crossing the picture
  const onFrame = 'frame' in note.dataset || (ph && note.dataset.atPhone === 'top');
  const pic = onFrame && target.parentElement!.querySelector('img, video'), y1 = pic ? pic.getBoundingClientRect().top - 10 : y1t; // no picture: the target is a thing itself, not a spot on one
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
  if (!viewer?.open) document.querySelectorAll<HTMLElement>('a.zoom').forEach(offer); // the open one's link stays, for focus to come back to
  pans();
};

// ── expandable figures (2026-12-22): a.zoom opens the picture at full size in a native <dialog>, with the figure's caption.
// Esc, Close or a click off the picture (over or under it, when it's as wide as the window) closes it, and focus goes back to the figure. It opens at the capture's own width, not at
// the window's (site.css, 9), and pans when that's more than fits: by scrolling, dragging or the arrow keys. The spot you clicked
// stays under the pointer. On phones it's twice as wide as the screen (v2.css). A click with a modifier key, or no <dialog>, follows
// the link to the file instead. A figure that already shows the capture about as big as the viewer would isn't a link (offer).
// The picture grows out of its figure and goes back into it (2026-12-24), so you see which one opened. What moves is a copy
// (.vfly); the dialog itself opens and closes at once, so focus, Esc and the page never wait for it, and a click or Esc halfway
// turns it around from where it is. Reduced motion and ?still=1: no copy, it just opens.
const GROW = 250, SHRINK = 200;
type Spot = { left: number; top: number; width: number; clip: string; dark: number }; // where the whole picture is, how much of it shows, how dark behind it
let fly: HTMLElement | null = null;
const land = () => { fly?.remove(); fly = null; };
// the whole picture as the viewer shows it: what's past the edges of its pane is cut off
function box(r: DOMRect, dark = 1): Spot {
  const p = viewer!.querySelector('.vscroll')!.getBoundingClientRect(), pc = (n: number, of: number) => +(Math.max(0, n) / of * 100).toFixed(3) + '%';
  return { left: r.left, top: r.top, width: r.width, clip: `inset(${pc(p.top - r.top, r.height)} ${pc(r.right - p.right, r.width)} ${pc(r.bottom - p.bottom, r.height)} ${pc(p.left - r.left, r.width)} round 0px)`, dark };
}
// the part of the capture a phone figure shows (Zoom.astro, phone), as fractions: x, y, width, height
const cropOf = (a: Element) => [...a.querySelectorAll<HTMLSourceElement>('source[data-crop]')].find((s) => matchMedia(s.media).matches)?.dataset.crop!.split(' ').map(Number);
function inFigure(a: Element, full: DOMRect): Spot {
  const im = a.querySelector('img')!, t = im.getBoundingClientRect(), crop = cropOf(a), [x, y, w, h] = crop || [0, 0, 1, 1], width = t.width / w;
  // a capture with its own corners is cut to them already; any other gets the figure's radius, at the size it's drawn there
  const r = crop || !im.style.getPropertyValue('--cx') ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--r-figure')) * full.width / width : 0;
  const pc = (n: number) => +(n * 100).toFixed(3) + '%';
  return { left: t.left - x * width, top: t.top - y * t.height / h, width, clip: `inset(${pc(y)} ${pc(1 - x - w)} ${pc(1 - y - h)} ${pc(x)} round ${r.toFixed(1)}px)`, dark: 0 };
}
function midway(): Spot | null {
  if (!fly) return null;
  const [dark, im] = [...fly.children];
  return { ...box(im.getBoundingClientRect(), +getComputedStyle(dark).opacity), clip: getComputedStyle(im).clipPath };
}
function travel(host: HTMLElement, img: HTMLImageElement, full: DOMRect, a: Spot, b: Spot, duration: number, done: () => void) {
  const me = fly = document.createElement('div'); me.className = 'vfly'; me.setAttribute('aria-hidden', 'true');
  const dark = document.createElement('div'), im = img.cloneNode() as HTMLImageElement; dark.className = 'vdark'; im.alt = '';
  Object.assign(im.style, { left: full.left + 'px', top: full.top + 'px', width: full.width + 'px', height: full.height + 'px', borderRadius: getComputedStyle(img).borderRadius });
  me.append(dark, im); host.append(me);
  const at = (s: Spot) => ({ transform: `translate(${s.left - full.left}px, ${s.top - full.top}px) scale(${s.width / full.width})`, clipPath: s.clip });
  const how = { duration, easing: EASE, fill: 'both' as const };
  dark.animate({ opacity: [a.dark, b.dark] }, how);
  im.animate([at(a), at(b)], how).finished.then(() => { if (fly === me) done(); }, () => {});
}
// just before the dialog closes, however it closes
function leaveViewer() {
  const root = document.documentElement;
  if (!viewer?.open || !root.classList.contains('viewing')) return;
  const img = viewer.querySelector('img')!, full = img.getBoundingClientRect(), a = midway() || box(full);
  land(); viewer.classList.remove('flying'); root.classList.remove('viewing');
  if (from && !still() && !RM()) travel(document.body, img, full, a, inFigure(from, full), SHRINK, land);
}
// Is there more to see than the figure shows? Its link comes and goes with the window's width (fitAll).
const WIDE = '(min-width:48em)', MORE = 1.2;
const fileOf = (a: Element) => a.getAttribute('href') || (a as HTMLElement).dataset.file!;
function offer(a: HTMLElement) {
  const im = a.querySelector('img')!, own = +im.getAttribute('width')!, drawn = im.getBoundingClientRect().width;
  if (!drawn || !own) return;
  const more = !!cropOf(a) || Math.min(own, matchMedia(WIDE).matches ? own : 2 * innerWidth) >= drawn * MORE;
  if (more === a.hasAttribute('href')) return;
  if (more) { a.setAttribute('href', a.dataset.file!); a.setAttribute('aria-haspopup', 'dialog'); delete a.dataset.file; }
  else { a.dataset.file = a.getAttribute('href')!; a.removeAttribute('href'); a.removeAttribute('aria-haspopup'); }
}
// a picture bigger than its pane: a mouse drags it (a finger, a wheel and a trackpad already scroll it), and the arrow keys move it
const pane = () => viewer!.querySelector<HTMLElement>('.vscroll')!;
const pans = () => { if (viewer?.open) { const s = pane(); viewer.classList.toggle('pans', s.scrollWidth > s.clientWidth || s.scrollHeight > s.clientHeight); } };
function grab(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || e.button || !viewer!.classList.contains('pans')) return;
  const im = e.currentTarget as HTMLElement, s = pane(), x = e.clientX + s.scrollLeft, y = e.clientY + s.scrollTop, end = new AbortController(), how = { signal: end.signal };
  im.setPointerCapture(e.pointerId); im.classList.add('held');
  im.addEventListener('pointermove', (m) => s.scrollTo(x - m.clientX, y - m.clientY), how);
  for (const t of ['pointerup', 'pointercancel']) im.addEventListener(t, () => { end.abort(); im.classList.remove('held'); }, how);
}
const STEP = 80, KEYS: Record<string, number[]> = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
const closeViewer = () => { leaveViewer(); viewer?.close(); };
let viewer: HTMLDialogElement | null = null, from: HTMLElement | null = null;
function openViewer(a: HTMLAnchorElement, at?: { clientX: number; clientY: number }) {
  const root = document.documentElement;
  if (!viewer) {
    viewer = document.createElement('dialog'); viewer.className = 'viewer';
    viewer.innerHTML = '<button type="button" class="vclose"></button><p class="vhint t-small" aria-hidden="true"></p><div class="vscroll"><img alt=""></div><p class="vcap t-small"></p>';
    const v = viewer;
    v.querySelector('.vclose')!.textContent = client().close; v.querySelector('.vhint')!.textContent = client().pan;
    v.querySelector('.vclose')!.addEventListener('click', closeViewer);
    v.addEventListener('click', (e) => { if (e.target === v || (e.target as HTMLElement).classList.contains('vscroll')) closeViewer(); });
    v.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') leaveViewer(); // Esc itself stays the browser's
      if (!KEYS[e.key] || e.altKey || e.ctrlKey || e.metaKey) return;
      const [left, top] = KEYS[e.key], s = pane();
      if (left ? s.scrollWidth > s.clientWidth : s.scrollHeight > s.clientHeight) { e.preventDefault(); s.scrollBy({ left, top }); }
    });
    v.addEventListener('cancel', leaveViewer); // the back gesture on Android
    v.addEventListener('close', () => { root.classList.remove('viewing'); from?.focus({ preventScroll: true }); document.querySelectorAll<HTMLElement>('a.zoom').forEach(offer); });
    document.body.appendChild(v);
  }
  const start = from === a ? midway() : null; land(); // still on its way back to this figure: turn it around
  const src = a.querySelector('img')!, img = new Image(), cap = a.closest('figure')?.querySelector('figcaption');
  // a new picture in a new pane each time: a used picture keeps showing the last file until the new one loads, and in Safari a used pane keeps the last one's scroll
  const old = pane(), fresh = old.cloneNode() as HTMLElement; fresh.append(img); old.replaceWith(fresh);
  img.draggable = false; img.addEventListener('pointerdown', grab);
  img.decoding = 'sync'; img.src = a.href; img.alt = src.alt;
  for (const k of ['width', 'height']) img.setAttribute(k, src.getAttribute(k) || '');
  img.style.cssText = src.style.cssText; // its corners
  const [nw, nh] = [+(src.getAttribute('width') || src.naturalWidth), +(src.getAttribute('height') || src.naturalHeight)];
  viewer.style.setProperty('--nw', String(nw)); viewer.style.setProperty('--ar', String(nh / nw));
  // what the figure shows (a part of the capture, or a smaller copy) holds its place until the whole of it has loaded
  const crop = cropOf(a);
  if (crop || src.currentSrc !== img.src) { const [x, y, w, h] = crop || [0, 0, 1, 1], pos = (o: number, s: number) => (s < 1 ? o / (1 - s) * 100 : 0) + '%'; img.style.background = `url("${src.currentSrc}") ${pos(x, w)} ${pos(y, h)} / ${w * 100}% ${h * 100}% no-repeat`;
    img.style.setProperty('--as-cut', src.getBoundingClientRect().width / w + 'px'); } // never smaller here than it was in the figure (v2.css)
  // the caption without its links (they would leave the page from inside the viewer)
  const words = cap ? [...cap.childNodes].filter((n) => (n as HTMLElement).tagName !== 'A').map((n) => n.textContent).join('').trim() : '';
  const note = a.closest('figure')?.querySelector('.sw-note:not([hidden])')?.textContent || ''; // its words are translated: say so here too
  viewer.querySelector('.vcap')!.textContent = note + words;
  viewer.setAttribute('aria-label', words ? note + words : src.alt); // named by its caption: the picture says its own alt
  from = a; root.classList.add('viewing');
  viewer.showModal();
  // where it starts: on the figure's part, with all of it in view; or with the spot you clicked still under the pointer; or at the left edge, unless the picture's point is at its right one (data-start)
  const sc = pane(), { width: W, height: H } = img.getBoundingClientRect(); viewer.scrollTop = 0;
  if (crop) sc.scrollTo(crop[0] * W, (crop[1] + crop[3]) * H - sc.clientHeight);
  else if (at && matchMedia(WIDE).matches) { const t = src.getBoundingClientRect(), p = sc.getBoundingClientRect(); sc.scrollTo((at.clientX - t.left) / t.width * W - at.clientX + p.left, (at.clientY - t.top) / t.height * H - at.clientY + p.top); }
  else sc.scrollTo(src.dataset.start === 'right' ? W : 0, 0);
  pans();
  viewer.querySelector<HTMLElement>('.vclose')!.focus({ preventScroll: true });
  if (still() || RM()) return;
  const v = viewer, full = img.getBoundingClientRect(); v.classList.add('flying');
  travel(v, img, full, start || inFigure(a, full), box(full), GROW, () => { v.classList.remove('flying'); land(); });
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

// A clip (src/lib/figures.ts): plays once when most of it is on screen, stops while it's off screen, and keeps its last frame. The film only loads when it
// starts. Reduced motion, ?still=1, data saver, one marked "wait" and, for a "wide" one, a phone: none of this, the picture keeps its play button (the click is below).
const PLAY = 'M22 17v30l25-15z', ICON = { play: PLAY, pause: 'M21 18h7v28h-7zM36 18h7v28h-7z', again: 'M32 19a13 13 0 1 0 13 13h-4.5A8.5 8.5 0 1 1 32 23.5V29l9-7.7L32 13.6z' };
const phone = () => matchMedia('(max-width:35em)').matches;
const lighter = (v: HTMLVideoElement) => { if (phone() && v.dataset.small) { v.src = v.dataset.small; delete v.dataset.small; } };
function clip(box: HTMLElement) {
  const v = box.querySelector('video')!, a = box.querySelector<HTMLAnchorElement>('a.vplay')!, L = client().clip;
  if (still() || RM() || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData || box.dataset.clip === 'wait' || (phone() && box.dataset.clip === 'wide')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'clip-b';
  const say = (k: keyof typeof ICON) => { if (b.dataset.s === k) return; b.dataset.s = k; b.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32"/><path d="${ICON[k]}"/></svg><span class="sr-only">${L[k]}</span>`; };
  let held = false, seen = false; // held: you stopped it, so scrolling doesn't start it again
  const go = () => { lighter(v); v.play().catch((e) => { if (e.name === 'NotAllowedError') { o.disconnect(); b.remove(); box.append(a); } }); }; // refused (a phone saving power): the picture and its play button
  say('play'); a.remove(); box.append(b);
  b.onclick = () => { if (v.paused) { held = false; seen = true; go(); } else { held = true; v.pause(); } };
  v.addEventListener('playing', () => { box.classList.add('on'); say('pause'); });
  v.addEventListener('pause', () => say(v.ended ? 'again' : 'play'));
  v.addEventListener('ended', () => say('again'));
  const o = new IntersectionObserver((es) => { const r = es[es.length - 1].intersectionRatio;
    if (r >= .6 && v.paused && !v.ended && !held) { seen = true; go(); } else if (r < .2 && seen && !v.paused) v.pause(); }, { threshold: [0, .2, .6] });
  o.observe(box); onLeave(() => { o.disconnect(); v.pause(); });
}

let started = false;
export function initHand() {
  if (started) return; started = true;
  let rt = 0;
  // the Korean hand (two files from a CDN, 560KB) waits for the page: text and pictures first, then the notes (site.css, 1)
  const handIn = () => document.documentElement.classList.add('hand-in');
  if (new URLSearchParams(location.search).has('still') || document.readyState === 'complete') handIn(); else addEventListener('load', handIn, { once: true });
  document.addEventListener('astro:after-swap', handIn); // the next page starts with it
  addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(fitAll, 120); });
  document.fonts.addEventListener?.('loadingdone', () => requestAnimationFrame(fitAll));
  // capture: before Astro's router sees the click
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a.zoom[href]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.HTMLDialogElement) return;
    e.preventDefault(); openViewer(a, e.detail ? e : undefined); // no detail: the keyboard
  }, true);
  // a Korean capture's switch (src/lib/figures.ts, data-en): every such figure on the page changes together. Both files are the same
  // size, so nothing moves, and the browser keeps the old picture up until the new one is in.
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('.swap a');
    if (!b || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    document.querySelectorAll<HTMLAnchorElement>('.swap a').forEach((s) => {
      const all = [...s.closest('figure')!.querySelectorAll<HTMLElement>('[data-other]')], label = s.textContent!;
      for (const z of all) {
        const other = z.dataset.other!, now = z instanceof HTMLImageElement ? z.getAttribute('src')! : fileOf(z as HTMLAnchorElement), img = z instanceof HTMLImageElement ? z : z.querySelector('img')!, cut = z.querySelector('source');
        z.dataset.other = now; if (z !== img) { if (z.hasAttribute('href')) z.setAttribute('href', other); else z.dataset.file = other; }
        if (img.srcset) img.srcset = img.srcset.replaceAll(now.replace(/\.\w+$/, '-'), other.replace(/\.\w+$/, '-')).replaceAll(now + ' ', other + ' ');
        img.setAttribute('src', other);
        if (cut) cut.srcset = other.replace(/\.\w+$/, '-phone.webp');
      }
      s.setAttribute('href', all[0].dataset.other!); s.textContent = s.dataset.label!; s.dataset.label = label;
      const note = s.parentElement!.querySelector<HTMLElement>('.sw-note')!; note.hidden = !note.hidden;
    });
  }, true);
  // a recording: play it where it is, and hand over to the browser's own controls (src/lib/figures.ts)
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a.vplay'), v = a?.parentElement?.querySelector('video');
    if (!a || !v || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.closest('.clip')) { // full screen on a phone, where its words can be read; its picture and button come back after. Anywhere else, in place
      const box = a.closest<HTMLElement>('.clip')!, big = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void }, full = phone() && box.dataset.clip === 'wide';
      const back = () => { if (document.fullscreenElement === v) return; document.removeEventListener('fullscreenchange', back); v.pause(); v.controls = false; v.currentTime = 0; v.setAttribute('aria-hidden', 'true'); v.setAttribute('tabindex', '-1'); box.classList.remove('on'); box.append(a); };
      lighter(v); box.classList.add('on');
      if (full && v.requestFullscreen) v.requestFullscreen().then(() => document.addEventListener('fullscreenchange', back), () => {});
      else if (full && big.webkitEnterFullscreen) { v.addEventListener('loadedmetadata', () => big.webkitEnterFullscreen!(), { once: true }); v.addEventListener('webkitendfullscreen', back, { once: true }); }
    }
    v.controls = true; v.removeAttribute('aria-hidden'); v.removeAttribute('tabindex'); v.focus({ preventScroll: true }); a.remove();
    if (v.error || v.networkState === v.NETWORK_NO_SOURCE) v.load(); // Firefox gives up on a video that came in with a page swap; ask again
    v.play().catch(() => {}); // refused: the controls are there to press
  }, true);
  document.addEventListener('keydown', (e) => { // Space presses them too, like any button
    const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a.vplay, .swap a');
    if (a && e.key === ' ') { e.preventDefault(); a.click(); }
  });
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
    onLeave(() => { from = null; land(); viewer?.close(); viewer?.remove(); viewer = null; document.documentElement.classList.remove('viewing'); });
    document.querySelectorAll<HTMLElement>('.wb').forEach(whiteboard);
    document.querySelectorAll<HTMLElement>('.clip').forEach(clip);
    fitAll();
    requestAnimationFrame(fitAll);
    document.fonts.ready.then(() => requestAnimationFrame(fitAll));
    if (!still()) document.querySelectorAll('.mk[data-mark]:not([data-seq]), [data-arrow-to]:not([data-seq])').forEach((h) => io.observe(h));
  });
}
