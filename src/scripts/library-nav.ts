// The library's bar (src/library/Bar.astro): which part you're in, where the steps go, and staying put while frames above load and grow.
// Every link is a plain #anchor, so the address and Back are the browser's; this only keeps the place they lead to.
import { onLeave } from './site';

interface Stop { id: string; name: string; group: string; at: HTMLElement; el: HTMLElement } // at: where it starts (the first of a group: the group's heading)

// your own scrolling, which always wins over a hold: the wheel, a finger, the scrollbar, the keys that scroll
const HOW = ['wheel', 'touchmove', 'pointerdown', 'keydown'], KEYS = [' ', 'Tab', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'];
const scrolls = (e: Event) => (e.type === 'keydown' ? KEYS.includes((e as KeyboardEvent).key) : e.type !== 'pointerdown' || (e as PointerEvent).clientX >= document.documentElement.clientWidth);

// before the bar is ready: did you scroll already, and did you come back here (a reload, Back or Forward)?
let own = false, again = document.readyState !== 'complete' && /reload|back/.test((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type || '');
for (const how of HOW) addEventListener(how, (e) => { if (scrolls(e)) own = true; }, { passive: true, capture: true });
document.addEventListener('astro:before-swap', (e) => { own = false; again = e.navigationType === 'traverse'; });

export function libraryNav(lib: HTMLElement) {
  const bar = lib.querySelector<HTMLElement>('.lib-bar'), all = lib.querySelector<HTMLElement>('.lib-all'); if (!bar || !all) return;
  const get = (id: string) => document.getElementById(id), hash = (a: HTMLAnchorElement) => decodeURIComponent(a.hash.slice(1));
  const button = bar.querySelector<HTMLButtonElement>('button')!, now = bar.querySelector<HTMLElement>('.lib-now')!, strip = bar.querySelector<HTMLElement>('.lib-groups ul')!;
  const [back, next] = [...bar.querySelectorAll<HTMLAnchorElement>('[data-step]')], stopped = new AbortController(), { signal } = stopped;

  // the stops, from the list itself
  const top = get('contents')!, stops: Stop[] = [{ id: 'contents', name: 'Contents', group: '', at: top, el: top }];
  all.querySelectorAll<HTMLElement>('p:nth-child(odd)').forEach((p) => {
    const head = p.querySelector('a')!, group = hash(head), links = [...p.nextElementSibling!.querySelectorAll('a')];
    (links.length ? links : [head]).forEach((a, i) => { const el = get(hash(a)); if (el) stops.push({ id: el.id, name: a.textContent!, group, el, at: (i === 0 && get(group)) || el }); });
  });

  const pad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, y = (el: HTMLElement) => el.getBoundingClientRect().top;
  // more groups than fit: the row fades where it goes on
  const cut = () => { const { scrollLeft: x, clientWidth: w, scrollWidth: s } = strip; strip.dataset.cut = [x > 1 && 'left', x < s - w - 1 && 'right'].filter(Boolean).join(' '); };
  strip.addEventListener('scroll', cut, { passive: true, signal });

  // where a jump landed. When something above it changes height it's put back there, until you scroll away
  let held: { el: HTMLElement; y: number; till: number } | null = null, tall = 0;
  let cur = -1;
  const show = () => {
    // the part you jumped to, while you're still there; else the last one that starts above the line
    let i = held && held.y === pad() ? stops.findIndex((s) => s.el === held!.el || s.at === held!.el) : -1;
    if (i < 0) { const line = pad() + 4; i = 0; while (i + 1 < stops.length && y(stops[i + 1].at) <= line) i++; }
    if (i === cur) return; cur = i;
    const { id, name, group } = stops[i]; now.textContent = name;
    ([[back, stops[i - 1], 'Previous'], [next, stops[i + 1], 'Next']] as const).forEach(([a, s, word]) => {
      if (s) a.href = `#${s.id}`; else a.removeAttribute('href');
      a.firstElementChild!.textContent = s ? `${word}: ${s.name}` : word;
    });
    lib.querySelectorAll<HTMLAnchorElement>('.lib-groups a, .lib-all a').forEach((a) => {
      const h = hash(a), on = a.closest('.lib-groups') ? h === group : h === id; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on && a.closest('.lib-groups')) strip.scrollLeft = a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2;
    });
  };

  const settle = () => { if (held && Math.abs(y(held.el) - held.y) > 1) scrollBy({ top: y(held.el) - held.y, behavior: 'instant' }); };
  const hold = (el: HTMLElement, at = pad(), ms = 400) => { held = { el, y: at, till: performance.now() + ms }; requestAnimationFrame(() => { settle(); show(); }); };
  // (and once more a moment later: Safari can report the new height before it has moved everything)
  const size = new ResizeObserver(() => { tall = document.documentElement.scrollHeight; settle(); setTimeout(settle, 150); show(); cut(); }); size.observe(lib);
  addEventListener('scroll', () => {
    if (held && Math.abs(y(held.el) - held.y) > 1) { if (performance.now() < held.till) settle(); else if (document.documentElement.scrollHeight === tall) held = null; }
    show();
  }, { passive: true, signal });

  // you scroll: let go at once. A wheel or a key over a sample's frame is only heard inside that frame, so each one listens too
  const free = (e: Event) => { if (scrolls(e)) held = null; };
  const listen = (w: Window | null) => { for (const how of HOW) w?.addEventListener(how, free, { passive: true, capture: true, signal }); };
  listen(window);
  lib.querySelectorAll<HTMLIFrameElement>('.lib-frame').forEach((f) => { const on = () => listen(f.contentWindow); on(); f.addEventListener('load', on, { signal }); });

  // Back, Forward and a reload: to the same part at the same height, however much the page has grown since. Kept for the tab, by the part in the address
  const path = location.pathname, KEY = `lib-left:${path}`; let going = false, here = location.hash;
  let left: Record<string, { id: string; y: number }> = {}; try { left = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { /* no storage: the part in the address */ }
  const leave = () => { left[here] = held ? { id: held.el.id, y: held.y } : { id: stops[cur].at.id, y: y(stops[cur].at) }; };
  const keep = () => { leave(); try { sessionStorage.setItem(KEY, JSON.stringify(left)); } catch { /* the same */ } };
  const goBack = (ms?: number) => { const was = left[here], el = get(was?.id || decodeURIComponent(here.slice(1))); if (el && lib.contains(el)) hold(el, was?.y, ms); };
  addEventListener('pagehide', keep, { signal });
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]'), el = a && get(hash(a));
    if (!a || !el || !lib.contains(el) || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    leave(); here = a.hash; going = true; setTimeout(() => { going = false; }, 100);
    if (all.contains(a)) all.hidePopover();
    hold(el);
    // once the browser has read the link: the bar names the new part right away, so a quick second press goes one further. A step keeps the keyboard
    setTimeout(() => { show(); if (a === back || a === next) (a.hasAttribute('href') ? a : button).focus({ preventScroll: true }); });
  }, { capture: true, signal });
  addEventListener('popstate', () => {
    if (going || location.pathname !== path) return;
    here = location.hash; goBack();
  }, { signal });

  // the full list opens under the bar, or over it while the bar is still low on the screen; they share the line between them
  all.addEventListener('beforetoggle', (e) => {
    if ((e as ToggleEvent).newState !== 'open') return;
    const r = bar.getBoundingClientRect(), low = r.bottom > innerHeight / 2;
    all.style.inset = low ? `auto 0 ${innerHeight - r.top - 1}px` : `${r.bottom - 1}px 0 auto`; all.style.maxHeight = `${low ? r.top : innerHeight - r.bottom}px`;
  }, { signal });
  all.addEventListener('toggle', () => { all.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); }, { signal });

  // arriving: the part in the address, or the place you left. Held until you scroll, as the frames above it are still to load.
  // (Safari goes to the part in the address once more, a second or so after a reload)
  show(); if (!again) delete left[here]; if (!own) goBack(3000);
  onLeave(() => { keep(); held = null; stopped.abort(); size.disconnect(); }); // held: a late settle() must not scroll the next page
}
