// The home's strip moves by itself (Sean, 2026-12-29: "Add the carousel auto-scroll his way"; his is julius.fm, measured that day): slowly to the left,
// it stops dead under the mouse and goes on when the mouse has left. You can always move the row yourself: a trackpad or wheel, a drag, a finger, the keyboard.
// It has no end, like his. The five pictures stand in the row again, for the eye, a click and a tap only (no tab stop, not read out). After two rounds it
// steps back by exactly one, onto the same pictures, so there's always a round on either side. It does that between two pen drawings, so nothing on screen changes.
// It also holds: while a key has the focus in it, under a finger, for WAIT after you moved it, while a picture travels, off screen, in a hidden tab, and once the
// button under the row was pressed. Reduced motion, ?still=1, data saver, paper and no script: the plain row, five pictures and an end.
import { onLeave, T } from './site';
import { saver, still, type Player } from './strip-play';

const SPEED = 35, WAIT = 3000, START = 900; // px a second; ms; ms until the row has closed up

/** The same pictures again, enough of them for the window and a while to spare. Before player(), which moves what's inside these too. */
export function loop(ul: HTMLElement): boolean {
  if (still() || saver()) return false;
  const first = [...ul.children] as HTMLElement[], last = first[first.length - 1], round = last.offsetLeft + last.offsetWidth - first[0].offsetLeft;
  if (!round) return false;
  for (let n = Math.ceil(1.5 * Math.max(innerWidth, screen.width) / round); n >= 0; n--) for (const li of first) {
    const c = li.cloneNode(true) as HTMLElement; c.setAttribute('aria-hidden', 'true'); c.style.animation = 'none';
    c.querySelector('a')!.tabIndex = -1; c.querySelector('img')!.removeAttribute('fetchpriority'); ul.append(c);
  }
  ul.dataset.loop = '';
  return true;
}

export function drift(ul: HTMLElement, play: Player) {
  const first = ul.children[0] as HTMLElement, again = ul.querySelector<HTMLElement>('li[aria-hidden]')!, end = new AbortController(), how = { signal: end.signal };
  const why = new Set<string>(); let id = 0, x = 0, was = ul.scrollLeft, t0 = 0, wait = performance.now() + START;
  const hold = (k: string, on: boolean) => { if (on) why.add(k); else why.delete(k); };
  const moves = (on: boolean) => { if (on !== ul.hasAttribute('data-drift')) ul.toggleAttribute('data-drift', on); }; // strip-play.ts: this isn't you moving the row

  function step(t: number) {
    id = requestAnimationFrame(step);
    const dt = Math.min(50, t - (t0 || t)), at = ul.scrollLeft; t0 = t;
    if (Math.abs(at - was) > .9) { was = at; x = at; wait = Math.max(wait, t + WAIT); } // you moved it, or it glides on
    const go = !why.size && t >= wait && !play.stopped() && !still() && !ul.matches('.held, .glides');
    moves(go); if (!go) return;
    // Browsers round where a row is, some to whole px: the place is kept here, or a slow row would stand still
    x += SPEED * dt / 1000;
    const round = again.offsetLeft - first.offsetLeft, last = ul.scrollWidth - ul.clientWidth;
    if (x >= 2 * round && (!play.busy() || x >= last - 1)) x -= round;
    ul.scrollLeft = x; was = ul.scrollLeft;
  }
  const run = (on: boolean) => { cancelAnimationFrame(id); id = 0; t0 = 0; moves(false); if (on) { x = was = ul.scrollLeft; id = requestAnimationFrame(step); } };
  const io = new IntersectionObserver((es) => run(es[es.length - 1].isIntersecting)); io.observe(ul); // a hidden tab gets no frames

  const mouse = (e: PointerEvent, on: boolean) => { if (e.pointerType !== 'mouse') return; hold('mouse', on); if (on) moves(false); else wait = Math.min(wait, performance.now()); };
  ul.addEventListener('pointerover', (e) => mouse(e, true), how); ul.addEventListener('pointerleave', (e) => mouse(e, false), how);
  if (matchMedia('(hover:hover)').matches && ul.matches(':hover')) hold('mouse', true); // it was there already
  const finger = (e: TouchEvent) => { hold('finger', e.touches.length > 0); moves(false); wait = performance.now() + WAIT; };
  for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) ul.addEventListener(k, finger, { passive: true, ...how });
  ul.addEventListener('focusin', () => hold('focus', ul.matches(':focus-visible, :has(:focus-visible)')), how); ul.addEventListener('focusout', () => hold('focus', false), how);
  ul.addEventListener('click', () => { wait = Math.max(wait, performance.now() + T.reveal + 400); }, how); // a picture leaves the row
  ul.addEventListener('mousedown', (e) => { if ((e.target as Element).closest('li[aria-hidden]')) e.preventDefault(); }, how); // the ones that stand there again never take the focus
  onLeave(() => { end.abort(); io.disconnect(); run(false); });
}
