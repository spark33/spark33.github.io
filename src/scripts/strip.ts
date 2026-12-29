// The home's strip of pictures (Home.astro, .strip).
// 1. The picture you click travels: it leaves the row, grows, and lands on its story's figure. Where the picture is a part of that figure
//    (src/data/strip.ts) it lands on that very part; any other fades into the figure once it's there. The link stays a plain jump, so the
//    address, focus, Back and your scrolling never wait for it. What moves is a copy, placed in the page and not in the window, so scrolling
//    halfway takes it along; the next click sends the next copy and drops this one. Not for the keyboard, a click with a modifier key,
//    reduced motion or ?still=1.
//    It leaves as it is right then, in the middle of its motion too (strip-play.ts), which holds still until it has landed.
// 2. A mouse can drag the row. Let go and it glides on and stops on a picture. A finger, a trackpad and the arrow keys already scroll it.
// 3. It moves by itself (strip-drift.ts).
import { everyPage, onLeave, T, RM } from './site';
import type { Player } from './strip-play';
const EASE = 'cubic-bezier(.65,0,.35,1)'; // --ease-inout: it starts slowly enough to see which picture leaves
const still = () => RM() || document.documentElement.classList.contains('still');
type Box = { left: number; top: number; width: number; height: number };

let copy: HTMLElement | null = null, run = 0;
const land = () => { copy?.remove(); copy = null; };
const radius = (e: Element) => parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0;

// where the picture lands: the figure's own box, and the picture's place in it
function landing(story: Element, a: HTMLElement, shape: number): { pic: Element; fig: DOMRect; to: Box } | null {
  const inView = (e: Element | null) => { const r = e?.getBoundingClientRect(); return !!r && r.width > 0 && r.top < innerHeight - 80 && r.bottom > 80; };
  const cut = a.dataset.on ? story.querySelector(`.pbody ${a.dataset.on}`) : null;
  // the part it was cut from, or else the figure's first picture: on a phone the calendar's after is a screen further down than its before
  const pic = inView(cut) ? cut! : [...story.querySelectorAll('.pbody :is(img, svg[role=img]), .pbody figure')].find(inView);
  if (!pic) return null;
  const fig = pic.getBoundingClientRect(), whole = { left: fig.left, top: fig.top, width: fig.width, height: fig.width * shape };
  if (pic !== cut || !a.dataset.at) return { pic, fig, to: whole };
  // the part of the file the figure shows: a phone may show a cut of it (figures.ts, data-phone)
  let [x, y, w, h] = (innerWidth < 768 ? a.dataset.atPhone! : a.dataset.at!).split(' ').map(Number), W = +pic.getAttribute('width')!, H = +pic.getAttribute('height')!;
  if (pic instanceof SVGSVGElement) { const v = pic.viewBox.baseVal; [x, y, W, H] = [x - v.x, y - v.y, v.width, v.height]; }
  const src = [...(pic.closest('picture')?.querySelectorAll<HTMLSourceElement>('source[data-crop]') ?? [])].find((s) => matchMedia(s.media).matches);
  if (src) { const [cx, cy, cw, ch] = src.dataset.crop!.split(' ').map(Number); [x, y, W, H] = [x - cx * W, y - cy * H, cw * W, ch * H]; }
  const k = fig.width / W, to = { left: fig.left + x * k, top: fig.top + y * k, width: w * k, height: h * k };
  // less than half of it is in what the figure shows: it goes to the whole figure instead
  const on = (Math.min(fig.right, to.left + to.width) - Math.max(fig.left, to.left)) / to.width;
  return { pic, fig, to: on < .5 ? whole : to };
}

function travel(a: HTMLAnchorElement, im: HTMLElement, corners: number, from: DOMRect) {
  land();
  const story = document.getElementById(a.hash.slice(1)), end = story && landing(story, a, from.height / from.width);
  if (!end) return; // nowhere in view to land
  const { pic, fig, to } = end, box = document.createElement('div'), img = im.querySelector('img')!;
  const top = Math.min(from.top, to.top), low = Math.max(from.bottom, to.top + to.height), px = (n: number) => n.toFixed(1) + 'px';
  box.className = 'strip-fly'; box.setAttribute('aria-hidden', 'true'); img.removeAttribute('fetchpriority'); img.loading = 'eager';
  Object.assign(box.style, { top: px(top + scrollY), height: px(low - top) });
  Object.assign(im.style, { left: px(to.left), top: px(to.top - top), width: px(to.width), height: px(to.height) });
  // what of it the figure shows, and its corners at the size it has on the way out
  const cut = [fig.top - to.top, to.left + to.width - fig.right, to.top + to.height - fig.bottom, fig.left - to.left].map((n) => px(Math.max(0, n)));
  const s = from.width / to.width, corner = pic instanceof HTMLImageElement ? radius(pic) : 0;
  box.append(im); document.body.append(box); copy = box;
  const move = im.animate([
    { transform: `translate(${px(from.left - to.left)}, ${px(from.top - to.top)}) scale(${s})`, clipPath: `inset(0px 0px 0px 0px round ${px(corners / s)})` },
    { transform: 'none', clipPath: `inset(${cut.join(' ')} round ${px(corner)})` },
  ], { duration: T.reveal, easing: EASE, fill: 'both' });
  // the figure comes in under it, so nothing is there twice while it's on its way
  pic.animate({ opacity: [0, 0, 1] }, { duration: T.reveal, easing: 'linear' });
  move.finished.then(() => box.animate({ opacity: [1, 0] }, { duration: T.press, easing: 'ease', fill: 'both' }).finished).then(() => { if (copy === box) land(); }, () => {});
}

const NEAR = 5, TAU = 220; // px before a press is a drag; ms the glide takes to lose most of its speed
everyPage(() => {
  const ul = document.querySelector<HTMLElement>('main > .strip ul'); if (!ul) return;
  // what moves inside the pictures comes after everything the page needs, its script too
  let play: Player | null = null, here = true; const off = new AbortController();
  const moves = () => void Promise.all([import('./strip-play'), import('./strip-drift')]).then(([m, d]) => { if (!here) return; const on = d.loop(ul); play = m.player(ul, document.querySelector<HTMLButtonElement>('.strip-b')!); if (on) d.drift(ul, play); }, () => {});
  if (!still()) { if (document.readyState === 'complete') moves(); else addEventListener('load', moves, { once: true, signal: off.signal }); }
  onLeave(() => { here = false; off.abort(); });
  let stop = () => false; // stops the glide; says if there was one
  onLeave(() => { stop(); land(); run++; });

  ul.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a'), pic = a?.querySelector<HTMLElement>('.strip-pic'); if (!a || !pic || still()) return;
    if (!e.detail || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const from = pic.getBoundingClientRect(), corners = radius(pic), me = ++run; let tries = 0;
    play?.hold('trip', true); const im = play?.copy(pic) ?? pic.cloneNode(true) as HTMLElement; setTimeout(() => { if (me === run) play?.hold('trip', false); }, T.reveal + 400);
    document.querySelectorAll<HTMLImageElement>(`${a.hash} img[loading=lazy]`).forEach((i) => { i.loading = 'eager'; });
    // after the jump
    const wait = () => { if (me !== run) return; if (location.hash === a.hash) travel(a, im, corners, from); else if (tries++ < 30) requestAnimationFrame(wait); };
    requestAnimationFrame(wait);
  });

  ul.addEventListener('dragstart', (e) => e.preventDefault());
  ul.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button || e.ctrlKey) return;
    if (e.clientY > ul.getBoundingClientRect().top + ul.clientHeight) return; // the scrollbar
    const caught = stop(), x0 = e.clientX, s0 = ul.scrollLeft, end = new AbortController(), how = { signal: end.signal };
    let held = false, at = [{ x: x0, t: e.timeStamp }];
    ul.addEventListener('pointermove', (m) => {
      if (!held) {
        if (Math.abs(m.clientX - x0) < NEAR) return;
        held = true; ul.setPointerCapture(e.pointerId); ul.classList.add('held'); play?.hold('drag', true);
      }
      ul.scrollLeft = s0 + x0 - m.clientX;
      at = [...at.filter((p) => m.timeStamp - p.t < 80), { x: m.clientX, t: m.timeStamp }];
    }, how);
    const up = (u: PointerEvent) => {
      end.abort();
      if (held || caught) { // it was a drag, or it caught the moving row: not a click
        const no = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
        ul.addEventListener('click', no, { capture: true, once: true }); setTimeout(() => ul.removeEventListener('click', no, true));
      }
      if (!held) return;
      ul.classList.remove('held'); play?.hold('drag', false);
      const a = at[0], b = at[at.length - 1], fresh = u.timeStamp - b.t < 80 && b.t > a.t;
      glide(fresh ? (a.x - b.x) / (b.t - a.t) : 0);
    };
    addEventListener('pointerup', up, how); addEventListener('pointercancel', up, how);
  });
  for (const t of ['wheel', 'keydown', 'touchstart']) ul.addEventListener(t, () => { stop(); }, { passive: true });

  // on at the speed it was let go, slower and slower, and to rest on the picture nearest to where that ends
  function glide(speed: number) {
    const max = ul!.scrollWidth - ul!.clientWidth, first = ul!.firstElementChild as HTMLElement, from = ul!.scrollLeft, aim = from + speed * TAU;
    const spots = [...ul!.children].map((li) => Math.min(max, (li as HTMLElement).offsetLeft - first.offsetLeft));
    const to = spots.reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a));
    let id = 0, t0 = 0;
    const rest = () => { cancelAnimationFrame(id); ul!.classList.remove('glides'); stop = () => false; };
    stop = () => { rest(); return true; };
    if (still()) { ul!.scrollLeft = to; return rest(); }
    ul!.classList.add('glides');
    const step = (t: number) => {
      t0 ||= t; const left = (from - to) * Math.exp(-(t - t0) / TAU);
      ul!.scrollLeft = to + left;
      if (Math.abs(left) < 1) { ul!.scrollLeft = to; rest(); } else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
  }
});
