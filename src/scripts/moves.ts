// The redesign piece's drawings that change once (.mo; src/styles/site.css). The HTML is the after, so without script and on paper the
// drawing is complete. Here each one goes back to its before, waits until it's on the screen, gives you time to read it, and moves once.
// The two buttons over it switch by hand, and using them (or pointing at the drawing) cancels the automatic move.
import { everyPage } from './site';
const MS = 500, READ = 2400, // the time a part takes to move; how long the before stays up first
  EASE = 'cubic-bezier(.65,0,.35,1)';
const still = () => document.documentElement.classList.contains('still');
const seen = (r: DOMRect) => r.width > 0 && r.height > 0;

everyPage(() => document.querySelectorAll<HTMLElement>('.prose figure.mo').forEach((fig) => {
  const stage = fig.querySelector<HTMLElement>('.mo-s');
  if (!stage || fig.querySelector('.mo-c')) return;
  // the old page's other 108 screens
  const cells = fig.querySelector('.cells');
  if (cells) cells.insertAdjacentHTML('beforeend', '<i class="x"></i>'.repeat(108));
  const bar = document.createElement('div');
  bar.className = 'mo-c'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', document.documentElement.lang === 'ko' ? '이전과 이후' : 'Before and after');
  const btn = [fig.dataset.a!, fig.dataset.b!].map((t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; bar.append(b); return b; });
  // a box around the stage keeps the height of its taller state, so nothing under the figure moves
  const box = document.createElement('div'); stage.before(bar, box); box.append(stage);

  const all = (q: string) => [...stage.querySelectorAll<HTMLElement>(q)];
  const parts = all('[data-f]'), made = all('[data-from]'), late = all('.flag, .g > b');
  const go = (e: HTMLElement, a: DOMRect, delay: number, size: boolean) => {
    const b = e.getBoundingClientRect(); if (!seen(a) || !seen(b)) return;
    const s = size ? ` scale(${a.width / b.width}, ${a.height / b.height})` : '';
    e.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)${s}`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: MS, delay, easing: EASE, fill: 'backwards' });
  };
  const set = (before: boolean, move = true) => {
    if (move && fig.classList.contains('is-a') === before) return;
    const from = parts.map((e) => e.getBoundingClientRect());
    fig.classList.toggle('is-a', before);
    btn.forEach((b, i) => b.setAttribute('aria-pressed', String(before === (i === 0))));
    if (!move || still()) return;
    parts.forEach((e, i) => go(e, from[i], i * 35, e.matches('.cells i')));
    if (before) return;
    made.forEach((e) => { const src = stage.querySelector(e.dataset.from!); if (src) go(e, src.getBoundingClientRect(), 0, true); });
    late.forEach((e, i) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: MS * .8 + i * 100, fill: 'backwards' }));
  };
  const hold = () => {
    const was = fig.classList.contains('is-a');
    const h = [true, false].map((a) => { fig.classList.toggle('is-a', a); return stage.offsetHeight; });
    fig.classList.toggle('is-a', was); box.style.minHeight = Math.max(...h) + 'px';
  };
  let auto = !still();
  btn.forEach((b, i) => { b.onclick = () => { auto = false; set(i === 0); }; });
  stage.onpointerenter = () => { auto = false; };
  set(auto, false); hold();
  let w = fig.offsetWidth;
  new ResizeObserver(() => { if (fig.offsetWidth !== w) { w = fig.offsetWidth; hold(); } }).observe(fig);
  if (!auto) return;
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); window.setTimeout(() => { if (auto) set(false); }, READ); }, { threshold: .6 });
  io.observe(stage);
}));
