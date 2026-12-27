// What only the library does (/library/, src/library/): states shown side by side, frames as tall as what's in them, the new annotations with
// their Replay buttons, and the timings. Its samples are the real parts, so everything else they do is the site's own script.
import { everyPage, onLeave } from './site';
import { annotate } from '../annotate/annotate';
import { libraryNav } from './library-nav';

// Hover, focus and press as classes, made from the site's own rules: each rule that names one is followed by the same rule for the class
const STATES: [RegExp, string][] = [[/:hover/g, '.ps-hover'], [/:focus-visible/g, '.ps-focus'], [/:active/g, '.ps-press']];
const done = new WeakSet<CSSStyleSheet>();
// (one inside a hover media query goes after the query, so a phone shows it too)
function states(list: CSSStyleSheet | CSSGroupingRule, out = list, at = -1) {
  for (let i = list.cssRules.length - 1; i >= 0; i--) {
    const r = list.cssRules[i];
    if (r instanceof CSSStyleRule) {
      const sel = STATES.reduce((s, [re, c]) => s.replace(re, c), r.selectorText);
      if (sel !== r.selectorText) out.insertRule(`${sel}{${r.style.cssText}}`, (at < 0 ? i : at) + 1);
    } else if (r instanceof CSSMediaRule && r.conditionText.includes('hover')) states(r, list, i);
    else if ('cssRules' in r) states(r as CSSGroupingRule);
  }
}

const framed = self !== top;
// a link inside a frame opens in the window, not in the frame
if (framed) document.addEventListener('click', (e) => {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window is the browser's to open
  const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href]:not(.zoom, .vplay, .swap a, [href^="#"])');
  if (a && !/^mailto:/.test(a.href)) { e.preventDefault(); e.stopPropagation(); top!.location.href = a.href; }
}, true);

everyPage(() => {
  const lib = document.querySelector<HTMLElement>('.lib'), only = document.querySelector<HTMLElement>('.lib-only');
  if (!lib && !only) return;
  for (const s of document.styleSheets) if (!done.has(s)) { done.add(s); try { states(s); } catch { /* another site's sheet */ } }

  const still = document.documentElement.classList.contains('still'), watch: ResizeObserver[] = [];
  lib?.querySelectorAll<HTMLIFrameElement>('.lib-frame').forEach((f) => {
    if (still) f.src += '?still=1';
    if (!('fit' in f.dataset)) return;
    const fit = () => {
      const box = f.contentDocument?.querySelector('.lib-only'); if (!box) return;
      const ro = new ResizeObserver(() => requestAnimationFrame(() => { const h = Math.ceil(box.getBoundingClientRect().height); if (h) f.style.setProperty('--h', String(h)); }));
      ro.observe(box); watch.push(ro);
    };
    f.addEventListener('load', fit); fit();
  });
  onLeave(() => watch.forEach((r) => r.disconnect()));

  if (lib) libraryNav(lib);

  // the open viewer's frame opens its picture once the page is in
  if (framed && only && 'open' in only.dataset) {
    // only to look at: inert before it opens, so opening it can't take the keyboard from the page around it
    const modal = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () { this.inert = true; modal.call(this); };
    const open = () => requestAnimationFrame(() => { if (innerWidth) only.querySelector<HTMLElement>('a.zoom')?.click(); }); // no width: a frame that isn't shown
    if (document.readyState === 'complete') open(); else addEventListener('load', open, { once: true });
  }

  const pens = lib?.querySelector<HTMLElement>('.lib-pens');
  if (pens) {
    const kit = annotate(pens); onLeave(kit.stop);
    pens.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest('[data-replay]'); if (b) kit.replay(b.closest('section')!); });
  }
  lib?.querySelector<HTMLElement>('.lib-play')?.addEventListener('click', (e) => (e.target as HTMLElement).parentElement!.classList.toggle('go'));
});
