// What moves inside the pictures of the home's strip (from julius.fm, whose cards are short silent films; 2026-12-28). In a real screen the pen marks it up
// again, in the order a person would: the marks, then the words, and the screen itself never moves (2026-12-29). In sola's picture the message arrives.
// It's a layer over the still picture (.strip-lay) that ends on the still picture, and then it's gone. So the still picture is what you see first, last and most of the time.
// They take turns from left to right: one starts every GAP, and none again before REST is over. Only pictures at least half on screen move, once
// the page is loaded (strip.ts fetches this script then too). All of it holds still while the row moves, while a picture travels and in a hidden tab. The button under the row stops it.
// Reduced motion, ?still=1, data saver, paper and no script: the still picture, and no button.
import { EASE as OUT, RM, T, onLeave } from './site';
import { client } from '../i18n';
import PEN from '../data/strip-pen.json';

const GAP = 2400, REST = 7000, FADE = 300, DRAWN = 3300; // DRAWN: the longest the pen is at it. The picture is over in under two GAPs, so no three move at once
const DRAW = 'cubic-bezier(.45,0,.2,1)'; // --ease-draw
export const still = () => RM() || document.documentElement.classList.contains('still');
export const saver = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
const pc = (n: number) => +(n * 100).toFixed(3) + '%';

type Step = [el: Element, frames: PropertyIndexedKeyframes, at: number, ms: number, easing: string];
/** Puts a picture's layers in `lay` and says how they move, and when it's over. */
type Scene = (lay: HTMLElement, src: string, lang: 'en' | 'ko') => Promise<[Step[], number]>;

// one more copy of a picture, exactly over the still one; clip: the only part of it that shows
async function layer(to: HTMLElement, src: string, clip = '') {
  const i = new Image(); i.alt = ''; i.src = src; i.style.clipPath = clip; await i.decode(); to.append(i); return i;
}
const part = (cls: string, css: Partial<CSSStyleDeclaration> = {}) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, css); return d; };
// where the time ends and the message starts in sola's picture, as a share of its height. It has more lines in English
const MESSAGE = { en: 265 / 750, ko: 311 / 750 };
const NS = 'http://www.w3.org/2000/svg', svg = (name: string, css: Record<string, string | number>) => { const e = document.createElementNS(NS, name); for (const k in css) e.setAttribute(k, String(css[k])); return e; };

// The same screens without the pen, and over them the still picture through a mask, uncovered along the way the pen went (scripts/og.mjs writes it down).
// So every stroke is the one in the picture, and what's between them is the same screen twice
let masks = 0;
const pen: Scene = async (lay, src) => {
  const lines = PEN[src.match(/([^/]+)\.webp$/)![1] as keyof typeof PEN], [w, h] = src.endsWith('-phone.webp') ? [328, 205] : [504, 315], id = `strip-pen-${masks++}`, steps: Step[] = [];
  await layer(lay, src.replace(/-(en|ko)(-phone)?\.webp$/, '-bare-$1$2.webp'));
  const box = svg('svg', { viewBox: `0 0 ${w} ${h}` }), mask = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }); let t = 700;
  const time = (l: (typeof lines)[number]) => 160 + l.long * 1.5, lift = 60, quick = Math.min(1, DRAWN / lines.reduce((n, l) => n + time(l) + lift, 0)); // with a lot to write, the hand goes faster
  for (const l of lines) {
    const p = svg('path', { d: l.d, 'stroke-width': l.w, pathLength: 1 }), ms = time(l) * quick; mask.append(p);
    steps.push([p, { strokeDashoffset: [1, 0] }, t, ms, DRAW], [p, { opacity: [0, 1] }, t, 1, 'linear']); t += ms + lift * quick;
  }
  box.append(mask, svg('image', { href: src, width: w, height: h, mask: `url(#${id})` })); lay.append(box);
  return [steps, t + 700];
};

const SCENES: Record<string, Scene> = {
  palette: pen, 'the-sheet': pen, 'redesign-skill': pen, 'data-model': pen,
  // the time is there; the message comes in under it
  sola: async (lay, src, lang) => {
    const top = pc(MESSAGE[lang]); lay.append(part('strip-ground', { top }));
    return [[[await layer(lay, src, `inset(${top} 0 0 0)`), { opacity: [0, 1], transform: ['translateY(6%)', 'none'] }, 1300, 700, OUT]], 2600];
  },
};

const ICON = { play: 'M5 3v14l12-7z', pause: 'M4 3h4v14H4zM12 3h4v14h-4z' };
let stopped = false; // by you: it stays stopped for the rest of the visit

type Card = { pic: HTMLElement; id: string; lay: HTMLElement; src: string; steps?: Step[]; ms: number; state: 'no' | 'loading' | 'ready' | 'failed'; seen: boolean; near: boolean; due: number; on: Animation[] };
/** stopped: by the button. busy: a picture on screen is in the middle of its motion. */
export interface Player { hold(why: string, on: boolean): void; copy(pic: HTMLElement): HTMLElement; stopped(): boolean; busy(): boolean }

/** A copy of a picture as it is right now, in the middle of its motion too. What moves on it fades, so it arrives as the still picture. */
function copy(pic: HTMLElement): HTMLElement {
  const c = pic.cloneNode(true) as HTMLElement, lay = c.querySelector('.strip-lay.on'), was = [...pic.querySelectorAll('.strip-lay, .strip-lay *')], now = [...c.querySelectorAll('.strip-lay, .strip-lay *')];
  if (!lay) { c.querySelector('.strip-lay')?.remove(); return c; }
  const mask = lay.querySelector('mask'); if (mask) lay.querySelector('image')!.setAttribute('mask', `url(#${mask.id += '-copy'})`);
  was.forEach((e, i) => e.getAnimations().forEach((a) => {
    const k = a.effect as KeyframeEffect, b = now[i].animate(k.getKeyframes(), { ...k.getTiming() } as KeyframeAnimationOptions); b.pause(); b.currentTime = a.currentTime;
  }));
  lay.animate({ opacity: [+getComputedStyle(pic.querySelector('.strip-lay')!).opacity, 0] }, { duration: T.move, easing: 'ease', fill: 'both' });
  return c;
}

export function player(ul: HTMLElement, button: HTMLButtonElement): Player {
  const none = { hold() {}, copy, stopped: () => stopped, busy: () => false };
  if (still() || saver()) return none;
  const held = new Set<string>(['load']), end = new AbortController(), how = { signal: end.signal };
  const cards: Card[] = [...ul.querySelectorAll<HTMLElement>('.strip-pic')].map((pic) => {
    const lay = part('strip-lay'); lay.setAttribute('aria-hidden', 'true');
    return { pic, lay, id: pic.closest('a')!.hash.replace('#story-', ''), src: '', ms: 0, state: 'no' as const, seen: false, near: false, due: 0, on: [] };
  }).filter((c) => SCENES[c.id]);
  let last = -GAP, timer = 0;
  const moving = () => !stopped && !held.size && !document.hidden && !still();

  const label = () => {
    const k = stopped ? 'play' : 'pause'; button.classList.toggle('on', !still());
    button.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${ICON[k]}"/></svg><span class="sr-only">${client().strip[k]}</span>`;
  };
  const rest = (c: Card) => { c.on.forEach((a) => a.cancel()); c.on = []; c.lay.classList.remove('on'); c.due = performance.now() + REST; };
  const settle = (c: Card) => { if (!c.on.length) return; c.on.forEach((a) => a.pause()); c.lay.animate({ opacity: [+getComputedStyle(c.lay).opacity, 0] }, { duration: T.press, easing: 'ease', fill: 'forwards' }).finished.then((a) => { rest(c); a.cancel(); }, () => {}); };

  async function load(c: Card) {
    if (c.state !== 'no') return; c.state = 'loading';
    try { c.pic.append(c.lay); const img = c.pic.querySelector('img')!; await img.decode(); c.src = img.currentSrc || img.src; [c.steps, c.ms] = await SCENES[c.id](c.lay, c.src, img.src.endsWith('-ko.webp') ? 'ko' : 'en'); c.state = 'ready'; } catch { c.state = 'failed'; c.lay.remove(); } // it stays a still picture
    tick();
  }
  function start(c: Card) {
    last = performance.now(); c.lay.classList.add('on');
    const whole = c.lay.animate({ opacity: [0, 1, 1, 0], offset: [0, FADE / c.ms, 1 - T.press / c.ms, 1] }, { duration: c.ms, fill: 'both' });
    c.on = [whole, ...c.steps!.map(([el, frames, delay, duration, easing]) => el.animate(frames, { delay, duration, easing, fill: 'both' }))];
    whole.onfinish = () => { rest(c); tick(); };
  }
  // the window went from a phone's width to a wider one, or back: another picture, so another layer
  const fresh = () => { for (const c of cards) if (c.state === 'ready' && c.src !== c.pic.querySelector('img')!.currentSrc) { rest(c); c.lay.replaceChildren(); c.state = 'no'; } };
  matchMedia('(max-width:47.99em)').addEventListener('change', () => setTimeout(() => { fresh(); update(); }, 300), how);
  // the next one: of the pictures on screen, the one that has waited longest, or the leftmost
  function tick() {
    clearTimeout(timer); if (!moving()) return;
    const next = cards.filter((c) => c.seen && c.state !== 'failed' && !c.on.length).sort((a, b) => a.due - b.due)[0]; if (next?.state !== 'ready') return; // still loading: it calls back
    const wait = Math.max(next.due, last + GAP) - performance.now();
    if (wait > 0) timer = window.setTimeout(tick, wait); else { start(next); tick(); }
  }
  function update() {
    if (still()) { cards.forEach((c) => c.on.length && rest(c)); label(); return; }
    for (const c of cards) { if (c.seen && !held.has('load') && !stopped) void load(c); for (const a of c.on) if (moving() && c.near) a.play(); else a.pause(); }
    tick();
  }

  const io = new IntersectionObserver((es) => { for (const e of es) { const c = cards.find((c) => c.pic === e.target)!; c.seen = e.intersectionRatio >= .5; c.near = e.isIntersecting; } update(); }, { threshold: [0, .5] }); // it starts when half of it is there, and may finish on its way out
  cards.forEach((c) => io.observe(c.pic));
  const hold = (why: string, on: boolean) => { if (on === held.has(why)) return; if (on) held.add(why); else held.delete(why); update(); };
  let slide = 0; ul.addEventListener('scroll', () => { if (ul.hasAttribute('data-drift')) return; hold('slide', true); clearTimeout(slide); slide = window.setTimeout(() => hold('slide', false), 160); }, { passive: true, ...how });
  document.addEventListener('visibilitychange', update, how);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { label(); update(); }, how);
  button.addEventListener('click', () => {
    stopped = !stopped; label();
    if (stopped) { clearTimeout(timer); cards.forEach(settle); } else { last = -GAP; cards.forEach((c) => { if (!c.on.length) c.due = 0; }); update(); }
  }, how);
  label();
  const first = window.setTimeout(() => hold('load', false), 900); // after the row has closed up
  onLeave(() => { end.abort(); io.disconnect(); clearTimeout(timer); clearTimeout(slide); clearTimeout(first); cards.forEach((c) => c.on.forEach((a) => a.cancel())); });
  return { hold, copy, stopped: () => stopped, busy: () => cards.some((c) => c.on.length > 0 && c.near) };
}
