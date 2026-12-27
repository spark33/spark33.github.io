// Site-wide behaviour (site v2, 2026-12-21): page swaps (Astro's ClientRouter), tonight's moon in the nav and the
// footer, copy buttons, and the other-language link that keeps your place. The hand marks, the picture viewer and the whiteboard
// live in hand.ts.
export const T = { press: 180, move: 280, reveal: 420 };
export const EASE = 'cubic-bezier(.22,1,.36,1)'; // --ease-out in v2.css
export const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
import { client, counterpart, langOf, loc } from '../i18n';
import { phaseNow, moonPath, phaseIndex } from '../lib/moon';
export { phaseNow, moonPath };
const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLElement | null;
const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as HTMLElement[];

// ── pages swap in place (Astro's ClientRouter), so nothing reloads. The document lives on:
// set things up once, and redo the per-page parts with everyPage(); onLeave() tidies up before the swap.
const leaving: (() => void)[] = [];
let loaded = false;
export const onLeave = (f: () => void) => { leaving.push(f); };
// a script first loaded by a later page can arrive after that page's astro:page-load, so it also runs right away
export const everyPage = (f: () => void) => { document.addEventListener('astro:page-load', f); if (loaded) f(); };
document.addEventListener('astro:page-load', () => { loaded = true; });
document.addEventListener('astro:before-swap', (e) => {
  leaving.splice(0).forEach((f) => f()); loaded = false;
  const h = e.newDocument.documentElement;
  if (document.documentElement.classList.contains('still')) h.classList.add('still');
});

// ── the title you click travels (2026-12-24): from its row, on the home or the writing index, to the top of the piece, and back to its
// row when you go back. Only that one title gets a view-transition-name, so no other title moves. Reduced motion and ?still=1: none does.
export const slugOf = (path: string) => path.match(/^(?:\/ko)?\/writing\/([^/]+)\/?$/)?.[1] || '';
let trip = '';
const titleOf = (doc: Document, s: string) => doc.querySelector<HTMLElement>(`.ptitle[data-s="${s}"]`) || doc.querySelector<HTMLElement>(`.rows [data-s="${s}"] .tt`);
document.addEventListener('astro:before-preparation', (e) => {
  $$('.tt, .ptitle').forEach((el) => (el.style.viewTransitionName = '')); trip = '';
  if (RM() || document.documentElement.classList.contains('still')) return;
  const here = $('.ptitle')?.dataset.s, to = slugOf(e.to.pathname);
  if (here) { if (e.direction === 'back' && /^(\/ko)?\/(writing\/)?$/.test(e.to.pathname)) trip = here; }
  else if (to && e.sourceElement?.closest(`.rows [data-s="${to}"]`)) trip = to;
  const el = trip && titleOf(document, trip); if (el) el.style.viewTransitionName = 'piece-title';
});
document.addEventListener('astro:before-swap', (e) => {
  const el = trip && titleOf(e.newDocument, trip); if (el) el.style.viewTransitionName = 'piece-title'; trip = '';
});

let started = false;
export function initSite() {
  if (started) return; started = true;

  // ── copy buttons
  const back = new WeakMap<HTMLElement, number>(); // per button, the timer that puts its label back
  document.addEventListener('click', (e) => {
    const c = (e.target as HTMLElement).closest('[data-copy]') as HTMLElement | null; if (!c) return;
    const label = (c.dataset.label ??= c.textContent || ''); // the real label, kept even if clicked again while it says "Copied"
    // the footer's: the words it copies are beside it, so when the browser says no they're selected for you, and a status line says which
    const from = c.dataset.copyFrom && c.parentElement!.querySelector(c.dataset.copyFrom), say = from && c.parentElement!.querySelector('[role=status]');
    const done = (ok: boolean) => {
      if (from) c.style.minWidth = Math.max(c.getBoundingClientRect().width, parseFloat(c.style.minWidth) || 0) + 'px'; // nothing beside it moves
      if (from && !ok) getSelection()?.selectAllChildren(from);
      if (say) say.textContent = ok ? client().mailCopied : client().mailPicked;
      c.dataset.done = ''; c.textContent = ok ? client().copied : from ? client().picked : client().pressC;
      clearTimeout(back.get(c)); back.set(c, window.setTimeout(() => { delete c.dataset.done; c.textContent = label; if (say) say.textContent = ''; }, 1400));
    };
    navigator.clipboard ? navigator.clipboard.writeText(c.dataset.copy!).then(() => done(true), () => done(false)) : done(false);
  });

  const lang = initLang();

  // ── per page: tonight's moon (nav, footer), named in the page's language
  everyPage(() => {
    lang.update();
    const p = Math.min(Math.max(phaseNow(), .001), .999), name = client().phases[phaseIndex(phaseNow())];
    $$('svg.moon path').forEach((el) => el.setAttribute('d', moonPath(p, 7.25, 9)));
    $$('svg.moon[role=img]').forEach((el) => el.setAttribute('aria-label', name));
    $$('[data-moon-name]').forEach((el) => (el.textContent = name));
  });
}

// ── the other language: the nav's link (a.langto) goes to this page's twin (on a 404, the other home). Switching reloads the page, and you land
// on the same spot: the block at the top of the screen is found again by its position among the page's blocks,
// which line up one to one between the two languages.
type Spot = { to: string; i: number; dy: number; f: number }; // the path, the block's position, its distance from the top, and how far down the page (0–1) if it's gone
const BLOCKS = 'main :is(h1,h2,h3,p,li,tr,figure,pre,blockquote,dl)';
function initLang() {
  const KEY = 'sp-lang-spot';
  const link = () => $('a.langto[data-lang]') as HTMLAnchorElement | null;
  const target = () => (document.body.dataset.page === '404' ? loc('/', langOf(counterpart(location.pathname))) : counterpart(location.pathname) + location.hash);
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a.langto[data-lang]') as HTMLAnchorElement | null; if (!a) return;
    a.href = target();
    const bs = $$(BLOCKS), i = bs.findIndex((b) => b.getBoundingClientRect().bottom > 8);
    if (scrollY > 40 && i >= 0) sessionStorage.setItem(KEY, JSON.stringify({ to: new URL(a.href).pathname, i, dy: bs[i].getBoundingClientRect().top, f: scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) } satisfies Spot));
  }, true);
  // arriving from the switch: find the same block and put it where it was
  let spot: Spot | null = null; try { spot = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  sessionStorage.removeItem(KEY);
  if (spot && spot.to === location.pathname && !location.hash) {
    const go = () => {
      const b = $$(BLOCKS)[spot.i];
      const y = b ? scrollY + b.getBoundingClientRect().top - spot.dy : spot.f * (document.documentElement.scrollHeight - innerHeight);
      scrollTo(0, Math.max(0, y));
    };
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
    go(); requestAnimationFrame(go); document.fonts.ready.then(go);
  }
  return { update: () => { const a = link(); if (a) a.href = target(); } };
}
