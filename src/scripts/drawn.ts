// About's drawings, moving (2026-12-28). The page has each of them drawn already (src/views/About.astro), and with reduced motion or
// ?still=1 that's all there is. Otherwise: the three in the text wiggle for three seconds and sit still; and
// the dandelion grows, goes to seed and blows away: once by itself, in under five seconds, and again at its own pace when you point at the
// song or the flower, or tap by them. The library shows the same drawings, still.
import { everyPage, onLeave } from './site';
import { clamp, ink } from '../lib/pen';
import { DOODLES, DANDELION, dandelion, runFrame } from '../lib/drawings';

const FPS = DANDELION.fps;
/** Runs a flip book, 8 frames a second unless it says so, to its last frame or until a frame returns false. Returns what stops it. */
const flip = (end: number, draw: (f: number) => boolean | void, done = () => {}, fps = FPS) => {
  let f = 0; const t = setInterval(() => { if (f > end || draw(f++) === false) { clearInterval(t); done(); } }, 1000 / fps);
  draw(f++); return () => clearInterval(t);
};
const seen = (el: Element, part: number, go: () => void) => {
  const io = new IntersectionObserver((e) => { if (e.at(-1)!.isIntersecting) { io.disconnect(); go(); } }, { threshold: part });
  io.observe(el); onLeave(() => io.disconnect());
};

everyPage(() => {
  if (document.documentElement.classList.contains('still') || document.querySelector('.lib-part')) return;
  let left = false; onLeave(() => { left = true; });
  const wait = (ms: number, go: () => void) => { const t = setTimeout(() => { if (!left) go(); }, ms); onLeave(() => clearTimeout(t)); };

  document.querySelectorAll<HTMLElement>('[data-doodle]').forEach((el, n) => {
    const svg = el.querySelector('svg')!, d = DOODLES[el.dataset.doodle!];
    seen(el, 1, () => wait(600 + n * 300, () => onLeave(flip(24, (f) => { svg.innerHTML = ink(d.at(f > 23 ? 0 : f), 5 + f % 4); }))));
  });

  const plant = document.querySelector<HTMLElement>('.dandelion'); if (!plant) return;
  const live = plant.querySelector<SVGGElement>('.live')!, link = plant.parentElement!.querySelector<HTMLElement>('a')!, words = link.closest('p')!;
  let stop: (() => void) | null = null, first = true;
  plant.dataset.on = ''; // from here the script draws it: the still one goes (site.css)
  const play = (byItself = false) => {
    if (stop) return;
    first = false;
    // beside the text the seeds have the open page, up to the photos. Those can end lower than the plant's top (`under`), so the seeds fly only as
    // high as keeps them clear: at lift 1 they reach 3px over the drawing's top, and each tenth less keeps them 3px lower. Under the text they
    // stay low, and either way they fade before the edge of the window
    const box = plant.getBoundingClientRect(), under = document.querySelector('.photos')!.getBoundingClientRect().bottom - box.top;
    const room = Math.min(DANDELION.w, document.documentElement.clientWidth - box.left - 4), lift = getComputedStyle(plant).position !== 'absolute' ? .2 : clamp((24 - under) / 30);
    // by itself it goes by the clock, so a slow machine skips a frame and doesn't run over
    const fps = byItself ? 12 : FPS, t0 = performance.now();
    stop = flip(Infinity, (n) => {
      const f = byItself ? runFrame((performance.now() - t0) / 1000) : n; if (f >= DANDELION.end) return false;
      live.innerHTML = ink(dandelion(f, room, lift), Math.floor(n * FPS / fps) % 4 * 977 + 3); return f < 9 || live.childElementCount > 0;
    }, () => { live.replaceChildren(); stop = null; }, fps);
  };
  onLeave(() => stop?.());
  seen(plant, .8, () => wait(700, () => { if (first) play(true); }));
  // a mouse: the word or the flower itself. A finger: anywhere on the song's lines, or the flower; on the word it opens the song
  for (const el of [link, plant]) el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') play(); });
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) play(); });
  for (const el of [words, plant]) el.addEventListener('click', (e) => { if (!(e.target as Element).closest('a')) play(); });
});
