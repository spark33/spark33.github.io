// Site-wide behaviour (site v2, 2026-12-21): page swaps (Astro's ClientRouter), tonight's moon in the nav and the
// footer, copy buttons, and the other-language link that keeps your place. The hand marks, the picture viewer and the whiteboard
// live in hand.ts. The v1 rail, theme switch, moonrise and hover cards went with the old look; cardContent() stays for
// the /lab/popovers/ page.
export const T = { press: 150, move: 280, reveal: 420 };
export const EASE = 'cubic-bezier(.23,1,.32,1)';
export const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
import { client, counterpart, langOf, loc } from '../i18n';
import { phaseNow, moonPath, phaseIndex } from '../lib/moon';
export { phaseNow, moonPath };
const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLElement | null;
const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as HTMLElement[];

export const data = () => JSON.parse($('#site-data')!.textContent || '{}');

// ── pages swap in place (Astro's ClientRouter), so nothing reloads. The document lives on:
// set things up once, and redo the per-page parts with everyPage(); onLeave() tidies up before the swap.
const leaving: (() => void)[] = [];
let loaded = false;
export const onLeave = (f: () => void) => { leaving.push(f); };
// a script first loaded by a later page can arrive after that page's astro:page-load, so it also runs right away
export const everyPage = (f: () => void) => { document.addEventListener('astro:page-load', f); if (loaded) f(); };
document.addEventListener('astro:page-load', () => { loaded = true; document.documentElement.style.scrollBehavior = ''; });
document.addEventListener('astro:before-swap', (e: any) => {
  leaving.splice(0).forEach((f) => f()); loaded = false;
  const h = e.newDocument.documentElement;
  if (document.documentElement.classList.contains('still')) h.classList.add('still');
  h.style.scrollBehavior = 'auto'; // jump to the new page's top (or #hash) instead of smooth-scrolling there
});

// ── the title you click travels (2026-12-24): from its row, on the home or the writing index, to the top of the piece, and back to its
// row when you go back. Only that one title gets a view-transition-name, so no other title moves. Reduced motion and ?still=1: none does.
let trip = '';
const titleOf = (doc: Document, s: string) => doc.querySelector<HTMLElement>(`.ptitle[data-s="${s}"]`) || doc.querySelector<HTMLElement>(`.rows [data-s="${s}"] .tt`);
document.addEventListener('astro:before-preparation', (e: any) => {
  $$('.tt, .ptitle').forEach((el) => (el.style.viewTransitionName = '')); trip = '';
  if (RM() || document.documentElement.classList.contains('still')) return;
  const here = $('.ptitle')?.dataset.s, to = slugOf(e.to.pathname);
  if (here) { if (e.direction === 'back' && /^(\/ko)?\/(writing\/)?$/.test(e.to.pathname)) trip = here; }
  else if (to && (e.sourceElement as Element | undefined)?.closest?.(`.rows [data-s="${to}"]`)) trip = to;
  const el = trip && titleOf(document, trip); if (el) el.style.viewTransitionName = 'piece-title';
});
document.addEventListener('astro:before-swap', (e: any) => {
  const el = trip && titleOf(e.newDocument, trip); if (el) el.style.viewTransitionName = 'piece-title'; trip = '';
});

let started = false;
export function initSite() {
  if (started) return; started = true;

  // ── copy buttons
  document.addEventListener('click', (e) => {
    const c = (e.target as HTMLElement).closest('[data-copy]') as HTMLElement | null; if (!c) return;
    const label = (c.dataset.label ??= c.textContent || ''); // the real label, kept even if clicked again while it says "Copied"
    const done = (ok: boolean) => { c.dataset.done = ''; c.textContent = ok ? client().copied : client().pressC; clearTimeout((c as any)._t); (c as any)._t = setTimeout(() => { delete c.dataset.done; c.textContent = label; }, 1400); };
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
const BLOCKS = 'main :is(h1,h2,h3,p,li,tr,figure,pre,blockquote,dl)';
function initLang() {
  const KEY = 'sp-lang-spot';
  const link = () => $('a.langto[data-lang]') as HTMLAnchorElement | null;
  const target = () => (document.body.dataset.page === '404' ? loc('/', langOf(counterpart(location.pathname))) : counterpart(location.pathname) + location.hash);
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a.langto[data-lang]') as HTMLAnchorElement | null; if (!a) return;
    a.href = target();
    const bs = $$(BLOCKS), i = bs.findIndex((b) => b.getBoundingClientRect().bottom > 8);
    if (scrollY > 40 && i >= 0) sessionStorage.setItem(KEY, JSON.stringify({ to: new URL(a.href).pathname, i, dy: bs[i].getBoundingClientRect().top, f: scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) }));
  }, true);
  // arriving from the switch: find the same block and put it where it was
  let spot: any = null; try { spot = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  sessionStorage.removeItem(KEY);
  if (spot && spot.to === location.pathname && !location.hash) {
    const go = () => {
      const b = $$(BLOCKS)[spot.i];
      const y = b ? scrollY + b.getBoundingClientRect().top - spot.dy : spot.f * (document.documentElement.scrollHeight - innerHeight);
      document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, Math.max(0, y)); document.documentElement.style.scrollBehavior = '';
    };
    if (history.scrollRestoration) history.scrollRestoration = 'manual';
    go(); requestAnimationFrame(go); document.fonts.ready.then(go);
  }
  return { update: () => { const a = link(); if (a) a.href = target(); } };
}

// how far you've read each piece (0–1), kept in this browser only (the lab's cards show it as a moon)
const READ = 'sp-read';
const readAll = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(READ) || '{}'); } catch (e) { return {}; } };
const slugOf = (path: string) => path.match(/^(?:\/ko)?\/writing\/([^/]+)\/?$/)?.[1] || '';
const moonIcon = (f: number) => `<svg class="mi" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6"/>${f > 0 ? `<path d="${moonPath(Math.min(.4999, Math.max(.04, f / 2)), 6, 7)}"/>` : ''}</svg>`;

// where Sean probably is right now, from the time in Seoul (up ~9, at work ~10:30–19:30 on weekdays, asleep from ~2)
function seoulNow(L: any) {
  const now = new Date(), parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  const m = +parts.hour * 60 + +parts.minute, weekend = parts.weekday === 'Sat' || parts.weekday === 'Sun';
  const state = m >= 120 && m < 540 ? 'asleep' : m >= 540 && m < 630 ? 'up' : m >= 630 && m < 1170 && !weekend ? 'work' : m >= 630 && weekend ? 'weekend' : 'off';
  const time = new Intl.DateTimeFormat(L.locale, { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit' }).format(now);
  return L.seoulNow(L.locale === 'en-US' ? time.toLowerCase() : time, state);
}

// what the card says for a trigger: { rich, html }, or null for no card. /lab/popovers/ lays them all out with this.
export function cardContent(el: HTMLElement) {
  const D = data(), L = client(), C = L.card;
  const ext = (label: string, href: string) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  const job = (k: string, host: string, extra = '') => { const j = D.jobs.find((x: any) => x.card === k); return j ? `<p><b>${j.company}</b>, ${j.where} · ${j.years}</p><p>${j.role}. ${j.line}</p>${extra}<p class="acts">${ext(host, j.url)}</p>` : ''; };
  // real footage, 600x450 (or 16:9 when wide), in public/v/: Baze's own promo film, mindlogic.ai's recordings, MongoDB's chatbot demo
  const vid = (n: string, wide = false) => `<video class="vid${wide ? ' wide' : ''}" src="/v/${n}.mp4" poster="/v/${n}.jpg" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>`;
  const read = readAll();
  const readLine = (p: any) => { const f = read[p.s] || 0; return `<p class="rd">${moonIcon(f)}<span>${f >= .99 ? L.readDone : f > 0 ? L.readPart(Math.round(f * 100), Math.max(1, Math.round(p.m * (1 - f)))) : L.mins(p.m)}</span></p>`; };
  const RICH: Record<string, () => string> = {
    baze: () => vid('baze-80') + C.baze(D),
    case: () => vid('baze-agent', true) + C.caseText,
    mindlogic: () => vid('informe-call') + C.mindlogic(D),
    mongodb: () => vid('mongodb-chat', true) + job('mongodb', 'mongodb.com', `<p class="faint">${C.mongodbClip}</p>`),
    deloitte: () => job('deloitte', 'deloittedigital.com'),
    email: () => C.email(D, seoulNow(L)),
    moon: () => `<p>${C.moon}</p>`,
    writing: () => C.writing(D.posts.length) + `<ul class="cl wl">${D.posts.map((p: any) => `<li><a href="${D.base}/writing/${p.s}/">${moonIcon(read[p.s] || 0)}<span>${p.t}</span></a></li>`).join('')}</ul>`,
  };
  const postCard = (slug: string) => { const p = D.posts.find((x: any) => x.s === slug); return p ? `<p><b>${p.t}</b></p><p>${p.x}</p>${readLine(p)}<p class="faint">${p.l}</p>` : ''; };
  const note = (el: HTMLElement) => {
    if (el.dataset.ff) return el.dataset.ff;
    if (el.id === 'moon') return `<i class="sw" aria-hidden="true"></i>${L.themeTo(document.documentElement.dataset.theme === 'light')}`;
    if (el.matches('[data-copy]')) return L.copyX(el.dataset.copy!);
    if (el instanceof HTMLAnchorElement) {
      if (el.target === '_blank') { try { return L.newTab(new URL(el.href).hostname.replace(/^www\./, '')); } catch (e) {} }
      if (el.hash && el.pathname === location.pathname) {
        const t = document.getElementById(decodeURIComponent(el.hash.slice(1))), h = t && (t.matches('h1,h2,h3') ? t : t.querySelector('h1,h2,h3'));
        const name = (h?.textContent || '').trim();
        return name && name.length < 40 ? L.jumpTo(name) : L.jump;
      }
    }
    return el.getAttribute('aria-label') || '';
  };
  const content = (el: HTMLElement) => {
    const k = el.dataset.card; if (k && RICH[k]) return { rich: true, html: RICH[k]() };
    const m = el instanceof HTMLAnchorElement && slugOf(el.pathname); if (m) return { rich: true, html: postCard(m) };
    const t = note(el); return t ? { rich: false, html: t } : null;
  };
  return content(el);
}
