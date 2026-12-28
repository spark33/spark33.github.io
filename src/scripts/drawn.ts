// About's drawings, moving (2026-12-28). The page has each of them drawn already (src/views/About.astro), and with reduced motion or
// ?still=1 that's all there is. Otherwise: the three in the text wiggle for three seconds and sit still; the map's line is drawn move
// by move; and the dandelion grows, goes to seed and blows away, once, and again when you point at the song or the flower, or tap by them.
import { everyPage, onLeave } from './site';
import { ink } from '../lib/pen';
import { DOODLES, DANDELION, dandelion } from '../lib/drawings';

const FPS = DANDELION.fps;
/** Runs a flip book at 8 frames a second, to its last frame or until a frame returns false. Returns what stops it. */
const flip = (end: number, draw: (f: number) => boolean | void, done = () => {}) => {
  let f = 0; const t = setInterval(() => { if (f > end || draw(f++) === false) { clearInterval(t); done(); } }, 1000 / FPS);
  draw(f++); return () => clearInterval(t);
};
const seen = (el: Element, part: number, go: () => void) => {
  const io = new IntersectionObserver((e) => { if (e.at(-1)!.isIntersecting) { io.disconnect(); go(); } }, { threshold: part });
  io.observe(el); onLeave(() => io.disconnect());
};

everyPage(() => {
  if (document.documentElement.classList.contains('still')) return;
  let left = false; onLeave(() => { left = true; });
  const wait = (ms: number, go: () => void) => { const t = setTimeout(() => { if (!left) go(); }, ms); onLeave(() => clearTimeout(t)); };

  document.querySelectorAll<HTMLElement>('[data-doodle]').forEach((el, n) => {
    const svg = el.querySelector('svg')!, d = DOODLES[el.dataset.doodle!];
    seen(el, 1, () => wait(600 + n * 500, () => onLeave(flip(24, (f) => { svg.innerHTML = ink(d.at(f > 23 ? 0 : f), 5 + f % 4); }))));
  });

  document.querySelectorAll('.route').forEach((map) => { map.classList.add('waits'); seen(map, .6, () => map.classList.add('goes')); });

  const plant = document.querySelector<HTMLElement>('.dandelion'); if (!plant) return;
  const live = plant.querySelector<SVGGElement>('.live')!, link = plant.parentElement!.querySelector<HTMLElement>('a')!, words = link.closest('p')!;
  let stop: (() => void) | null = null, first = true;
  const play = () => {
    if (stop) return;
    first = false; plant.dataset.on = '';
    // beside the text the seeds have the open page; under it they stay low, and either way they fade before the edge of the window
    const room = Math.min(DANDELION.w, document.documentElement.clientWidth - plant.getBoundingClientRect().left - 4), lift = getComputedStyle(plant).position === 'absolute' ? 1 : .2;
    stop = flip(DANDELION.end, (f) => { live.innerHTML = ink(dandelion(f, room, lift), f % 4 * 977 + 3); return f < 9 || live.childElementCount > 0; }, () => { live.replaceChildren(); stop = null; });
  };
  onLeave(() => stop?.());
  seen(plant, .8, () => wait(1200, () => { if (first) play(); }));
  // a mouse: the word or the flower itself. A finger: anywhere on the song's lines, or the flower; on the word it opens the song
  for (const el of [link, plant]) el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') play(); });
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) play(); });
  for (const el of [words, plant]) el.addEventListener('click', (e) => { if (!(e.target as Element).closest('a')) play(); });
});
