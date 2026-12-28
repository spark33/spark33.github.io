// What moves inside the pictures of the home's strip (from julius.fm, whose cards are short silent films; 2026-12-28). Each picture has one
// small motion that says what its piece is about: the old screen changes into the new one, tasks land on the board, lines get drawn, the
// message arrives. It's a layer over the still picture (.strip-lay), made of the same pictures and the story's own drawing, it ends on the still
// picture, and then it's gone. So the still picture is what you see first, last and most of the time.
// They take turns from left to right: one starts every GAP, and none again before REST is over. Only pictures at least half on screen move, once
// the page is loaded. All of it holds still while the row moves, while a picture travels and in a hidden tab. The button under the row stops it.
// Reduced motion, ?still=1, data saver, paper and no script: the still picture, and no button.
import { EASE as OUT, RM, T, onLeave } from './site';
import { client } from '../i18n';
import { CUT, MESSAGE, TASKS } from '../data/strip';

const GAP = 2400, REST = 7000, FADE = 300;
const INOUT = 'cubic-bezier(.65,0,.35,1)', DRAW = 'cubic-bezier(.45,0,.2,1)'; // --ease-inout, --ease-draw
const still = () => RM() || document.documentElement.classList.contains('still');
const saver = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
const pc = (n: number) => +(n * 100).toFixed(3) + '%';

type Step = [el: Element, frames: PropertyIndexedKeyframes, at: number, ms: number, easing: string];
/** Puts a picture's layers in `lay` and says how they move, and when it's over. */
type Scene = (lay: HTMLElement, src: string, lang: 'en' | 'ko') => Promise<[Step[], number]>;

// one more copy of a picture, exactly over the still one; clip: the only part of it that shows
async function layer(to: HTMLElement, src: string, clip = '') {
  const i = new Image(); i.alt = ''; i.src = src; i.style.clipPath = clip; await i.decode(); to.append(i); return i;
}
const part = (cls: string, css: Partial<CSSStyleDeclaration> = {}) => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, css); return d; };
const before = (src: string) => src.replace(/-(en|ko)\.webp$/, '-before-$1.webp');

const SCENES: Record<string, Scene> = {
  // the old screen, then the new one from left to right, in the same place
  palette: async (lay, src) => [[[await layer(lay, before(src)), { clipPath: ['inset(0 0 0 0)', 'inset(0 0 0 100%)'] }, 1700, 1100, INOUT]], 3000],
  // the old screen lifts off the new one
  'redesign-skill': async (lay, src) => [[[await layer(lay, before(src)), { transform: ['none', 'translateY(-100%)'] }, 1700, 1000, INOUT]], 2900],
  // the board without the new task, then its two boxes land one after the other, ringed as in the piece's film
  'the-sheet': async (lay, src) => {
    const [X, Y, W, H] = CUT['the-sheet'].at, steps: Step[] = [];
    const inset = (x: number, y: number, w: number, h: number, round = '') => `inset(${pc((y - Y) / H)} ${pc(1 - (x + w - X) / W)} ${pc(1 - (y + h - Y) / H)} ${pc((x - X) / W)}${round})`;
    for (const { at: [x, y, w, h], below } of TASKS) (await layer(lay, src, inset(x - 6, y - 6 + below, w + 12, h + 12))).style.transform = `translateY(${pc(-below / H)})`;
    for (const [i, { at: [x, y, w, h] }] of TASKS.entries()) {
      const task = part('strip-task', { transformOrigin: `${pc((x + w / 2 - X) / W)} ${pc((y + h / 2 - Y) / H)}` }), at = 1100 + i * 450;
      await layer(task, src, inset(x, y, w, h, ` round ${pc(16 / W)} / ${pc(16 / H)}`));
      const ring = part('strip-ring', { left: pc((x - X) / W), top: pc((y - Y) / H), width: pc(w / W), height: pc(h / H) }); task.append(ring); lay.append(task);
      steps.push([task, { opacity: [0, 1, 1], transform: ['translateY(-9%) scale(1.35)', 'none'] }, at, 700, OUT], [ring, { opacity: [1, 0] }, at + 1500, 500, 'ease']);
    }
    return [steps, 3900];
  },
  // the nouns, then the lines between them and their verbs, and the ring last. The drawing is the story's own
  'data-model': async (lay) => {
    const { on, at: [X, Y, W, H] } = CUT['data-model'], svg = document.querySelector(`#story-data-model ${on}`)!.cloneNode(true) as SVGSVGElement, steps: Step[] = [];
    for (const a of ['class', 'role', 'aria-label']) svg.removeAttribute(a);
    svg.setAttribute('viewBox', [X, Y, W, H].join(' ')); svg.querySelector('.nouns')!.setAttribute('font-size', '20'); lay.append(part('strip-ground'), svg);
    const lines = [...svg.querySelectorAll<SVGPathElement>('.lines path')], words = [...svg.querySelectorAll<SVGElement>('.verbs > *')], ring = svg.querySelector('.ring')!;
    const draw = (p: Element, t: number, ms: number) => { p.setAttribute('pathLength', '1'); p.classList.add('drawn'); steps.push([p, { strokeDashoffset: [1, 0] }, t, ms, DRAW], [p, { opacity: [0, 1] }, t, 1, 'linear']); };
    let t = 700;
    for (let i = 0; i < lines.length; i += 2) {
      const b = lines[i].getBBox(), [patch, verb] = [words[i], words[i + 1]], [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => +patch.getAttribute(k)!);
      if (x < X + 3 || x + w > X + W - 3 || y < Y + 3 || y + h > Y + H - 3) { patch.remove(); verb.remove(); } // the edge would cut it (og.mjs does the same)
      else steps.push([patch, { opacity: [0, 1] }, t + 200, 1, 'linear'], [verb, { opacity: [0, 1] }, t + 250, 300, 'ease']);
      if (b.x > X + W || b.x + b.width < X || b.y > Y + H || b.y + b.height < Y) continue; // not in this part of the drawing
      if (!lines[i].matches('.inferred')) draw(lines[i], t, 600);
      steps.push([lines[i + 1], { opacity: [0, 1] }, t + 450, 150, 'linear']); t += 130;
    }
    draw(ring, t + 500, 800);
    return [steps, t + 500 + 800 + 500];
  },
  // the time is there; the message comes in under it
  sola: async (lay, src, lang) => {
    const top = pc(MESSAGE[lang]); lay.append(part('strip-ground', { top }));
    return [[[await layer(lay, src, `inset(${top} 0 0 0)`), { opacity: [0, 1], transform: ['translateY(6%)', 'none'] }, 1300, 700, OUT]], 2600];
  },
};

const ICON = { play: 'M5 3v14l12-7z', pause: 'M4 3h4v14H4zM12 3h4v14h-4z' };
let stopped = false; // by you: it stays stopped for the rest of the visit

type Card = { pic: HTMLElement; id: string; lay: HTMLElement; steps?: Step[]; ms: number; state: 'no' | 'loading' | 'ready' | 'failed'; seen: boolean; due: number; on: Animation[] };
export interface Player { hold(why: string, on: boolean): void; copy(pic: HTMLElement): HTMLElement }

/** A copy of a picture as it is right now, in the middle of its motion too. What moves on it fades, so it arrives as the still picture. */
function copy(pic: HTMLElement): HTMLElement {
  const c = pic.cloneNode(true) as HTMLElement, lay = c.querySelector('.strip-lay.on'), was = [...pic.querySelectorAll('.strip-lay, .strip-lay *')], now = [...c.querySelectorAll('.strip-lay, .strip-lay *')];
  if (!lay) { c.querySelector('.strip-lay')?.remove(); return c; }
  was.forEach((e, i) => e.getAnimations().forEach((a) => {
    const k = a.effect as KeyframeEffect, b = now[i].animate(k.getKeyframes(), { ...k.getTiming() } as KeyframeAnimationOptions); b.pause(); b.currentTime = a.currentTime;
  }));
  lay.animate({ opacity: [+getComputedStyle(pic.querySelector('.strip-lay')!).opacity, 0] }, { duration: T.move, easing: 'ease', fill: 'both' });
  return c;
}

export function player(ul: HTMLElement, button: HTMLButtonElement): Player {
  const none = { hold() {}, copy };
  if (still() || saver()) return none;
  const lang = document.documentElement.lang === 'ko' ? 'ko' : 'en', held = new Set<string>(['load']), end = new AbortController(), how = { signal: end.signal };
  const cards: Card[] = [...ul.querySelectorAll<HTMLElement>('.strip-pic')].map((pic) => {
    const lay = part('strip-lay'); lay.setAttribute('aria-hidden', 'true');
    return { pic, lay, id: pic.closest('a')!.hash.replace('#story-', ''), ms: 0, state: 'no' as const, seen: false, due: 0, on: [] };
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
    try { c.pic.append(c.lay); const img = c.pic.querySelector('img')!; await img.decode(); [c.steps, c.ms] = await SCENES[c.id](c.lay, img.currentSrc || img.src, img.src.endsWith('-ko.webp') ? 'ko' : 'en'); c.state = 'ready'; } catch { c.state = 'failed'; c.lay.remove(); } // it stays a still picture
    tick();
  }
  function start(c: Card) {
    last = performance.now(); c.lay.classList.add('on');
    const whole = c.lay.animate({ opacity: [0, 1, 1, 0], offset: [0, FADE / c.ms, 1 - T.press / c.ms, 1] }, { duration: c.ms, fill: 'both' });
    c.on = [whole, ...c.steps!.map(([el, frames, delay, duration, easing]) => el.animate(frames, { delay, duration, easing, fill: 'both' }))];
    whole.onfinish = () => { rest(c); tick(); };
  }
  // the next one: of the pictures on screen, the one that has waited longest, or the leftmost
  function tick() {
    clearTimeout(timer); if (!moving()) return;
    const next = cards.filter((c) => c.seen && c.state === 'ready' && !c.on.length).sort((a, b) => a.due - b.due)[0]; if (!next) return;
    const wait = Math.max(next.due, last + GAP) - performance.now();
    if (wait > 0) timer = window.setTimeout(tick, wait); else { start(next); tick(); }
  }
  function update() {
    if (still()) { cards.forEach((c) => c.on.length && rest(c)); label(); return; }
    for (const c of cards) { if (c.seen && !held.has('load') && !stopped) void load(c); for (const a of c.on) if (moving() && c.seen) a.play(); else a.pause(); }
    tick();
  }

  const io = new IntersectionObserver((es) => { for (const e of es) cards.find((c) => c.pic === e.target)!.seen = e.intersectionRatio >= .5; update(); }, { threshold: .5 });
  cards.forEach((c) => io.observe(c.pic));
  const hold = (why: string, on: boolean) => { if (on === held.has(why)) return; if (on) held.add(why); else held.delete(why); update(); };
  let slide = 0; ul.addEventListener('scroll', () => { hold('slide', true); clearTimeout(slide); slide = window.setTimeout(() => hold('slide', false), 160); }, { passive: true, ...how });
  document.addEventListener('visibilitychange', update, how);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { label(); update(); }, how);
  button.addEventListener('click', () => {
    stopped = !stopped; label();
    if (stopped) { clearTimeout(timer); cards.forEach(settle); } else { last = -GAP; cards.forEach((c) => { if (!c.on.length) c.due = 0; }); update(); }
  }, how);
  label();
  // after everything the page needs, and after the row has closed up
  let first = 0; const go = () => { first = window.setTimeout(() => hold('load', false), 900); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true, ...how });
  onLeave(() => { end.abort(); io.disconnect(); clearTimeout(timer); clearTimeout(slide); clearTimeout(first); cards.forEach((c) => c.on.forEach((a) => a.cancel())); });
  return { hold, copy };
}
