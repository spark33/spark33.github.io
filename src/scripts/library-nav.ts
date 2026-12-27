// The library's bar (src/library/Bar.astro): which part you're in, where the steps go, and staying put while frames above load and grow.
// Every link is a plain #anchor, so the address and Back are the browser's; this only keeps the place they lead to.
import { onLeave } from './site';

interface Stop { id: string; name: string; group: string; at: HTMLElement; el: HTMLElement } // at: where it starts (the first of a group: the group's heading)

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
  const hold = (el: HTMLElement, at = pad()) => { held = { el, y: at, till: performance.now() + 400 }; requestAnimationFrame(() => { settle(); show(); }); };
  const size = new ResizeObserver(() => { tall = document.documentElement.scrollHeight; settle(); show(); cut(); }); size.observe(lib);
  addEventListener('scroll', () => {
    if (held && Math.abs(y(held.el) - held.y) > 1) { if (performance.now() < held.till) settle(); else if (document.documentElement.scrollHeight === tall) held = null; }
    show();
  }, { passive: true, signal });

  // your own scrolling wins at once: the wheel, a finger, a key that scrolls (Space on a button presses it). Over a sample's frame only the frame
  // hears them, so each one listens too
  const KEYS = [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'];
  const free = (e: Event) => { const k = (e as KeyboardEvent).key, on = e.target as Element; if (!k || (KEYS.includes(k) && !(k === ' ' && on.closest?.('button')) && !all.contains(on))) held = null; };
  const listen = (w: Window) => { for (const how of ['wheel', 'touchmove', 'keydown']) w.addEventListener(how, free, { passive: true, signal }); };
  listen(window);
  lib.querySelectorAll<HTMLIFrameElement>('.lib-frame').forEach((f) => {
    const on = () => { try { listen(f.contentWindow!); } catch { /* it didn't load, so it's the browser's own error page */ } }; on(); f.addEventListener('load', on, { signal });
  });

  // Back and Forward: to the same part at the same height, however much the page has grown since
  const path = location.pathname, left = new Map<string, { el: HTMLElement; y: number }>(); let going = false;
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]'), el = a && get(hash(a));
    if (!a || !el || !lib.contains(el) || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    left.set(location.hash, { el: stops[cur].at, y: y(stops[cur].at) }); going = true; setTimeout(() => { going = false; }, 100);
    if (all.contains(a)) all.hidePopover();
    hold(el);
    // once the browser has read the link: the bar names the new part right away, so a quick second press goes one further. A step keeps the keyboard
    setTimeout(() => { show(); if (a === back || a === next) (a.hasAttribute('href') ? a : button).focus({ preventScroll: true }); });
  }, { capture: true, signal });
  addEventListener('popstate', () => {
    if (going || location.pathname !== path) return;
    const was = left.get(location.hash), el = get(decodeURIComponent(location.hash.slice(1)));
    if (was) hold(was.el, was.y); else if (el) hold(el);
  }, { signal });

  // the full list opens under the bar, or over it while the bar is still low on the screen; they share the line between them
  all.addEventListener('beforetoggle', (e) => {
    if ((e as ToggleEvent).newState !== 'open') return;
    const r = bar.getBoundingClientRect(), low = r.bottom > innerHeight / 2;
    all.style.inset = low ? `auto 0 ${innerHeight - r.top - 1}px` : `${r.bottom - 1}px 0 auto`; all.style.maxHeight = `${low ? r.top : innerHeight - r.bottom}px`;
  }, { signal });
  all.addEventListener('toggle', () => { all.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); }, { signal });

  const el = get(decodeURIComponent(location.hash.slice(1))); show();
  if (el && lib.contains(el)) requestAnimationFrame(() => { if (Math.abs(y(el) - pad()) < 40) hold(el); });
  onLeave(() => { held = null; stopped.abort(); size.disconnect(); });
}
