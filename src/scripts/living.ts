// Living titles: see components/LivingTitles.astro (the list) and the piece's own title (pages/writing/[slug].astro).
// A host (.lhost, data-s = slug) gets .on while it performs; ENACT runs the slug's performance.
import { T, EASE, RM, phaseNow, moonPath, everyPage, onLeave } from './site';
import { client } from '../i18n';

const nextSola = () => {
  const k = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' })), n = new Date(k); n.setHours(9, 17, 0, 0); if (n <= k) n.setDate(n.getDate() + 1);
  const m = Math.round((+n - +k) / 6e4); return client().sola(Math.floor(m / 60), m % 60);
};
let bleedRaf = 0;
const bleed = (el: HTMLElement, on: boolean) => {
  const d = document.getElementById('bleedD')!, from = +(d.getAttribute('scale') || 0), to = on ? 3.2 : 0, t0 = performance.now();
  cancelAnimationFrame(bleedRaf); if (RM()) return; if (on) el.style.filter = 'url(#bleed)';
  const step = (now: number) => { const k = Math.min(1, (now - t0) / T.reveal), e = 1 - Math.pow(1 - k, 3); d.setAttribute('scale', (from + (to - from) * e).toFixed(2)); if (k < 1) bleedRaf = requestAnimationFrame(step); else if (!on) el.style.filter = ''; };
  bleedRaf = requestAnimationFrame(step);
};
const conn = (el: HTMLElement) => { // the "has many" line between the two entities
  el.querySelector(':scope>.conn')?.remove();
  const r = el.getBoundingClientRect(), a = el.querySelector('[data-e=a]')!.getBoundingClientRect(), b = el.querySelector('[data-e=b]')!.getBoundingClientRect();
  if (Math.abs(a.top - b.top) > a.height / 2) return; // the two entities wrapped onto different lines: the outlines alone
  const ax = a.left + a.width / 2 - r.left, ay = a.top - r.top - 5, bx = b.left + b.width / 2 - r.left, by = b.top - r.top - 5, top = Math.min(ay, by) - 22;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'conn'); svg.setAttribute('width', String(r.width)); svg.setAttribute('height', String(r.height)); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path d="M${ax} ${ay}C${ax} ${top},${bx} ${top},${bx} ${by}"/><text x="${(ax + bx) / 2}" y="${top + 4}" text-anchor="middle">${client().hasMany}</text>`; el.append(svg);
  const path = svg.querySelector('path')!; path.style.setProperty('--len', String(path.getTotalLength()));
};

// ── titles that show the work. Their floats live inside .lt and are placed against the host (the list row or the
// piece's h1): one row of them above the title's first line, at their word's x, never wider than the host.
const after = (el: any, ms: number, f: () => void) => (el._tt ||= []).push(window.setTimeout(f, ms));
const halt = (el: any) => { (el._tt || []).forEach(clearTimeout); el._tt = []; };
const fadeIn = (el: HTMLElement) => { if (!RM()) el.animate([{ opacity: 0, translate: '0 3px' }, { opacity: 1, translate: '0 0' }], { duration: T.move, easing: EASE }); };
// put a float above the first line of the title, left edge at x (kept inside the host); returns the x it got
const lift = (h: HTMLElement, f: HTMLElement, x: number) => {
  const r = h.getBoundingClientRect(), top = h.querySelector('.lt')!.getBoundingClientRect().top - r.top;
  const l = Math.max(0, Math.min(x, r.width - f.offsetWidth));
  f.style.left = l + 'px'; f.style.top = top - f.offsetHeight - 3 + 'px'; return l;
};
const xOf = (h: HTMLElement, w: Element) => w.getClientRects()[0].left - h.getBoundingClientRect().left;
// a pill whose text changes: the width eases to the new text instead of jumping
const say = (p: HTMLElement, s: string, anim = true) => {
  const tx = p.querySelector<HTMLElement>('.tx')!, from = p.offsetWidth; p.style.width = ''; tx.textContent = s; const to = p.offsetWidth;
  if (anim && !RM()) { p.style.width = from + 'px'; void p.offsetWidth; fadeIn(tx); }
  p.style.width = to + 'px';
};
// size a pill for the widest of the texts it will say, so where it's placed holds for all of them
const widest = (p: HTMLElement, all: string[]) => { let w = 0, best = all[0]; for (const t of all) { say(p, t, false); if (p.offsetWidth > w) { w = p.offsetWidth; best = t; } } say(p, best, false); return best; };
const strike = (h: HTMLElement, on: boolean) => { // a hand-drawn line through the word that was replaced
  h.querySelector(':scope>.strike')?.remove(); if (!on) return;
  const r = h.getBoundingClientRect(), j = h.querySelector('.jira')!.getClientRects()[0], x0 = j.left - r.left - 1, x1 = j.right - r.left + 1, y = j.top - r.top + j.height * .56, w = x1 - x0;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'strike'); svg.setAttribute('width', String(r.width)); svg.setAttribute('height', String(r.height)); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path d="M${x0} ${y + 1.6}C${x0 + w * .3} ${y - .4},${x0 + w * .62} ${y + 1.2},${x1} ${y - 1.8}"/>`; h.append(svg);
  const p = svg.querySelector('path')!; p.style.setProperty('--len', String(Math.ceil(p.getTotalLength()) + 1));
};
const STEPS = { en: ['PR opened', 'merged to dev', 'on main'], ko: ['진행 중', 'dev 머지', '완료'] }; // the statuses GitHub moves a task through (the piece's flow figure)
const PAL = [['mint', '#45EC88'], ['blue', '#1751D0'], ['coral', '#DA483E']];
// a Korean page can still show an English title (a piece not translated yet): its floats stay English too
const isKo = (h: HTMLElement) => document.documentElement.lang === 'ko' && !h.closest('[lang=en]') && !h.querySelector('.lt[lang=en]');
const nextIn = () => nextSola().replace(/^sola · 09:17 · /, '');

const ENACT: Record<string, (el: any, on: boolean) => void> = {
  // the-sheet: Jira is struck, the board is a spreadsheet cell, and the cell's value changes itself, GitHub as its editor
  'the-sheet'(el, on) {
    halt(el); el.classList.remove('drawn', 'sel', 'val'); strike(el, on); if (!on) return;
    const tag = el.querySelector('.cv'), st = STEPS[isKo(el) ? 'ko' : 'en'];
    widest(tag, st); lift(el, tag, xOf(el, el.querySelector('.cell')) - 2); // placed for its widest status, on the cell's left edge
    void el.offsetWidth;
    if (RM()) { say(tag, st[2], false); return el.classList.add('drawn', 'sel', 'val'); }
    say(tag, st[0], false);
    after(el, 40, () => el.classList.add('drawn')); after(el, 40 + T.reveal + 60, () => el.classList.add('sel'));
    const t = 40 + T.reveal + 260; after(el, t, () => el.classList.add('val')); after(el, t + 700, () => say(tag, st[1])); after(el, t + 1400, () => say(tag, st[2]));
  },
  // palette: one swatch through the palette's real history (2023 mint, FactChat blue, Baze coral), the real screen from
  // each step beside it, and the tinted words change with it
  palette(el, on) {
    halt(el); const sw = el.querySelector('.swt'), th = el.querySelector('.thumb'), imgs = [...th.querySelectorAll('img')] as HTMLImageElement[], names = client().pal;
    th.classList.remove('ok'); if (!on) return after(el, T.move + 40, () => th.classList.remove('sh'));
    const step = (i: number) => { el.dataset.c = PAL[i][0]; sw.querySelector('.hex').textContent = PAL[i][1]; sw.querySelector('.nm').textContent = names[i]; imgs.forEach((m, k) => m.classList.toggle('cur', k === i)); };
    imgs.forEach((m) => { if (!m.getAttribute('src')) m.src = m.dataset.src!; }); // fetched the first time it performs
    let ww = 0, wi = 0; PAL.forEach((_, i) => { step(i); if (sw.offsetWidth > ww) { ww = sw.offsetWidth; wi = i; } });
    step(wi); lift(el, sw, xOf(el, el.querySelector('.tok'))); step(0); // placed for its widest name
    // the screen goes where there's room without covering anything: beside the title on a piece; in the list, under the
    // date in the meta column once the row has opened. Phones: no room, so the swatch and the words alone
    const r = el.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(el.querySelector('.lt'));
    const ink = Math.max(...[...rg.getClientRects()].map((q) => q.right)) - r.left, m = el.querySelector(':scope .m') as HTMLElement | null;
    let w = 0, x = 0, y = 0;
    if (m) {
      const mr = m.getBoundingClientRect(), xpi = el.querySelector('.xpi') as HTMLElement, open = r.height + (xpi ? xpi.scrollHeight : 0);
      if (mr.left - r.left > ink + 24) { x = mr.left - r.left; y = mr.bottom - r.top + 12; w = Math.min(200, r.right - mr.left, (open - 8 - y) * 1.6); }
    } else {
      const from = Math.max(ink, sw.offsetLeft + sw.offsetWidth) + 24; w = Math.min(200, r.width - from, r.height * 1.6); x = r.width - w; y = (r.height - w / 1.6) / 2;
    }
    th.classList.toggle('sh', w >= 120);
    if (w >= 120) { th.style.width = w + 'px'; th.style.left = x + 'px'; th.style.top = y + 'px'; after(el, m && !RM() ? T.move + 40 : 0, () => th.classList.add('ok')); }
    if (RM()) return step(2);
    after(el, 700, () => step(1)); after(el, 1400, () => step(2));
  },
  // redesign-skill: the agent at work. One status line reads each source (its chip settles in beside it, where there's
  // room), then counts the variants and pages it draws while "redesigns a UI" inks in, and ends on what the pass took
  'redesign-skill'(el, on) {
    halt(el); const st = el.querySelector('.stat'), ci = el.querySelector('.cites'), cs = [...ci.querySelectorAll('span')], C = client();
    cs.forEach((c) => c.classList.remove('in')); st.classList.remove('in'); el.classList.remove('wait'); if (!on) return;
    const src = cs.map((c) => c.textContent!), wide = C.rsDraw(20, 7);
    widest(st, [wide, C.rsEnd, ...src.map(C.rsRead)]); ci.classList.remove('no'); // placed for the longest thing it says (in Korean, the ending)
    const gw = st.offsetWidth + 8 + ci.offsetWidth, room = el.getBoundingClientRect().width;
    const x = lift(el, st, Math.min(xOf(el, el.querySelector('.rs')), room - (gw <= room ? gw : st.offsetWidth)));
    ci.classList.toggle('no', gw > room); if (gw <= room) { lift(el, ci, x + st.offsetWidth + 8); }
    if (RM()) { cs.forEach((c) => c.classList.add('in')); say(st, C.rsEnd, false); return st.classList.add('in'); }
    el.classList.add('wait'); say(st, C.rsRead(src[0]), false); st.classList.add('in');
    src.forEach((s, i) => { if (i) after(el, i * 420, () => say(st, C.rsRead(s))); after(el, i * 420 + 280, () => cs[i].classList.add('in')); });
    const t1 = 1250, tx = st.querySelector('.tx');
    after(el, t1, () => { say(st, wide); tx.textContent = C.rsDraw(1, 1); }); after(el, t1 + 150, () => el.classList.remove('wait'));
    for (let n = 2; n <= 20; n++) after(el, t1 + 200 + (n - 2) * 35, () => (tx.textContent = C.rsDraw(n, Math.ceil((n * 7) / 20))));
    after(el, t1 + 200 + 18 * 35 + 170, () => say(st, C.rsEnd));
  },
  attention(el, on) {
    const lt = el.querySelector('.lt'), ws = [...lt.querySelectorAll('.w')]; clearInterval(el._t); lt.classList.toggle('sweep', on && !RM()); ws.forEach((w) => w.classList.remove('lit'));
    if (!on || RM()) return; let i = 0; const tick = () => { ws.forEach((w, k) => w.classList.toggle('lit', k === i || k === i + 1)); i = (i + 1) % (ws.length + 1); }; tick(); el._t = setInterval(tick, 420);
  },
  sparkle(el, on) {
    const g = el.querySelector('.guess'); el.querySelector('.lspk').classList.toggle('loop', on); clearInterval(el._t); if (!on) return;
    const G = client().guess; let i = 0; g.textContent = G[0]; if (!RM()) el._t = setInterval(() => (g.textContent = G[(i = (i + 1) % G.length)]), 800);
  },
  'data-model'(el, on) { el.querySelector(':scope>.conn')?.remove(); if (on) conn(el); },
  chemistry(el, on) {
    if (!on || RM()) return; const cs = [...el.querySelectorAll('.ch')] as HTMLElement[];
    cs.forEach((c) => { c.style.transition = 'none'; c.style.translate = `${(Math.random() - .5) * 1.1}em ${(Math.random() - .5) * 1.2}em`; c.style.opacity = '.35'; }); void el.offsetWidth;
    cs.forEach((c, i) => { c.style.transition = `translate var(--t-reveal) var(--ease-out) ${i * 40}ms,opacity var(--t-reveal) var(--ease-out) ${i * 40}ms`; c.style.translate = '0 0'; c.style.opacity = '1'; });
  },
  // sola: the separate morning pings stack up, fold into the one 09:17 message, which then says when the next one is.
  // The inbox receipt keeps its own slot beside them (work doesn't merge), where there's room
  sola(el, on) {
    halt(el); const stk = el.querySelector('.stk'), pgs = [...stk.querySelectorAll('.pg:not(.mg)')] as HTMLElement[], mg = stk.querySelector('.mg'), rc = el.querySelector('.rcp');
    [...pgs, mg].forEach((p) => p.classList.remove('d0', 'd1', 'd2', 'gone')); rc.classList.remove('in'); if (!on) return;
    const morn = mg.dataset.m ||= mg.querySelector('.tx').textContent, live = nextIn();
    pgs.forEach((p) => (p.style.width = '')); const pw = Math.max(...pgs.map((p) => p.offsetWidth)); pgs.forEach((p) => (p.style.width = pw + 'px')); // one card size
    say(mg, live, false); const lw = mg.offsetWidth; say(mg, morn, false);
    stk.style.width = Math.max(pw + 20, lw, mg.offsetWidth) + 'px'; stk.style.height = mg.offsetHeight + 'px';
    rc.classList.remove('no'); // measured as shown, even if it had no room last time
    const x = lift(el, stk, xOf(el, el.querySelector('.once'))), room = el.getBoundingClientRect().width, sw = stk.offsetWidth, rw = rc.offsetWidth;
    if (x >= rw + 12) lift(el, rc, x - rw - 12); else if (x + sw + 12 + rw <= room) lift(el, rc, x + sw + 12); else rc.classList.add('no');
    if (RM()) { rc.classList.add('in'); say(mg, live, false); return mg.classList.add('d0'); }
    after(el, 0, () => rc.classList.add('in'));
    pgs.forEach((p, i) => after(el, 200 + i * 250, () => pgs.slice(0, i + 1).forEach((q, k) => { q.classList.remove('d0', 'd1', 'd2'); q.classList.add('d' + (i - k)); q.style.translate = `${k * 10}px 0`; })));
    after(el, 1300, () => { pgs.forEach((q) => { q.classList.remove('d0', 'd1', 'd2'); q.classList.add('gone'); q.style.translate = ''; }); mg.classList.add('d0'); });
    after(el, 2100, () => say(mg, live));
  },
  'this-site'(el, on) { bleed(el.querySelector('.lt'), on); },
};

export const perform = (host: any, on: boolean) => { host.classList.toggle('on', on); ENACT[host.dataset.s]?.(host, on); };

// tonight's moon in the o's of "moon", wherever the title appears
everyPage(() => {
  const p = Math.min(Math.max(phaseNow(), .001), .999);
  document.querySelectorAll('[data-moon]').forEach((m) => (m.innerHTML = `<svg viewBox="0 0 18 18"><circle cx="9" cy="9" r="7.5"/><path d="${moonPath(p, 7.5, 9)}"/></svg>`));
});

let hold = 0; // see keep() below
for (const ev of ['touchstart', 'wheel']) addEventListener(ev, () => hold++, { passive: true });
// the list: one row performs at a time
everyPage(() => {
  const list = document.querySelector('.livel') as HTMLElement;
  if (!list) return;
  let cur: any = null;
  const set = (li: any) => {
    if (cur === li) return;
    if (cur) perform(cur, false);
    cur = li; list.classList.toggle('has', !!li);
    if (li) perform(li, true);
  };
  // a tap: the row above may be closing, which would slide the tapped title up from under the finger (phones have no
  // scroll anchoring to speak of), so the page follows it until the rows settle. A new touch or wheel lets go
  const keep = (li: any) => {
    const t = li.querySelector('.lt'), y0 = t.getBoundingClientRect().top, end = performance.now() + T.move + 160, id = ++hold;
    const f = () => { if (id !== hold) return; const dy = t.getBoundingClientRect().top - y0; if (Math.abs(dy) >= .5) window.scrollBy({ top: dy, behavior: 'instant' }); if (performance.now() < end) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  // while a row opens, the rows below slide: wait for it to settle, then take whatever is under the pointer
  let lock = 0, px = 0, py = 0;
  const under = () => { const li = document.elementFromPoint(px, py)?.closest('.livel>li'); if (li) set(li); };
  const go = (li: any) => { if (performance.now() < lock) return; set(li); lock = performance.now() + T.move + 60; setTimeout(() => { if (list.matches(':hover')) under(); }, T.move + 80); };
  (list.querySelectorAll(':scope>li') as NodeListOf<any>).forEach((li) => {
    li.addEventListener('pointermove', (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; if (!li.classList.contains('on')) go(li); });
    li.addEventListener('pointerdown', (e: PointerEvent) => (li._pt = e.pointerType));
    li.addEventListener('focusin', () => { if (!li._pt || li._pt === 'mouse') set(li); });
    li.querySelector('a').addEventListener('click', (e: Event) => { const t = li._pt && li._pt !== 'mouse'; li._pt = null; if (t && !li.classList.contains('on')) { e.preventDefault(); keep(li); set(li); } });
  });
  list.addEventListener('pointerleave', (e) => { if ((e as PointerEvent).pointerType === 'mouse') set(null); });
  onLeave(() => set(null));
});

// the piece's own title performs once as you arrive, then again whenever you point at it (or tap it)
everyPage(() => {
  const h = document.querySelector('.ptitle.lhost') as HTMLElement; if (!h) return;
  let rest = 0; const run = (ms: number) => { clearTimeout(rest); perform(h, true); if (ms) rest = window.setTimeout(() => perform(h, false), ms); };
  const arrive = window.setTimeout(() => { if (!h.classList.contains('on')) run(2600); }, T.move + 160);
  h.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') run(0); });
  h.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(rest); perform(h, false); } });
  h.addEventListener('click', () => (h.classList.contains('on') ? perform(h, false) : run(2600)));
  onLeave(() => { clearTimeout(arrive); clearTimeout(rest); perform(h, false); cancelAnimationFrame(bleedRaf); });
});

// The title you click travels: from its row to the top of the piece, and back to its row when you go back.
// Only that one title gets a view-transition-name, so the others don't fly across the page.
let morph = '';
const NAME = (s: string) => 'lt-' + s;
const lt = (doc: Document, s: string) => doc.querySelector<HTMLElement>(`.ptitle[data-s="${s}"] .lt`) || doc.querySelector<HTMLElement>(`.livel [data-s="${s}"] .lt`);
document.addEventListener('astro:before-preparation', (e: any) => {
  document.querySelectorAll<HTMLElement>('.lt').forEach((el) => (el.style.viewTransitionName = ''));
  const to = e.to.pathname.match(/^(?:\/ko)?\/writing\/([^/.]+)\/?$/), here = document.querySelector<HTMLElement>('.ptitle')?.dataset.s;
  morph = to ? to[1] : here && /^(\/ko)?\/$/.test(e.to.pathname) ? here : '';
  const el = morph && lt(document, morph); if (el) el.style.viewTransitionName = NAME(morph); else morph = '';
});
document.addEventListener('astro:before-swap', (e: any) => {
  const el = morph && lt(e.newDocument, morph); if (el) el.style.viewTransitionName = NAME(morph); morph = '';
});
