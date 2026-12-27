// What every group of browser checks shares: the site's address, its pages, a browser, and ok(), which counts and prints.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const B = `http://localhost:${process.env.PORT || 4390}`;
export const H = process.env.H; // the hash of the throwaway preview key tests/run.sh builds with
export const OUT = process.env.OUT || 'test-results';
export const ROOT = fileURLToPath(new URL('../', import.meta.url)); // the repo
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';

export const EN = ['/', '/work/baze/', '/writing/', '/about/', '/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/attention/', '/writing/sparkle/', '/writing/data-model/', '/writing/chemistry/', '/writing/sola/', '/writing/this-site/'];
export const KO = EN.map((p) => '/ko' + p);
export const PAGES = [...EN, ...KO, '/404.html'];
export const LISTED = ['the-sheet', 'palette', 'redesign-skill', 'data-model', 'sola']; // essays (stage: essay), in order
// what each share card says, by its path (written by scripts/og.mjs with the pictures)
export const CARDS = JSON.parse(fs.readFileSync(ROOT + 'scripts/og-cards.json', 'utf8'));

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export let fails = 0, passes = 0;
export const ok = (name, cond, extra = '') => {
  if (!cond) fails++; else passes++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : ''));
};

// errors on any page of any group; `phase` says where in the run it happened
export const errors = [];
let phase = '';
export const setPhase = (name) => { phase = name; };

export const launch = (...args) => puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--font-render-hinting=none', ...args], headless: 'new' });
export let browser; // the one most checks share, open before the first group
export const openBrowser = async () => { browser = await launch(); };

// a new page that is past the preview gate, with its errors collected
export async function mk({ w = 1440, h = 900, mobile = false, theme = null, reduced = false, key = true, intro = false, ctx = null } = {}) {
  const p = await (ctx || browser).newPage();
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  if (reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.on('pageerror', (e) => errors.push(`[${w}] {${phase}} pageerror ${p.url()}: ${e.message} ${(e.stack || '').split('\n').slice(0,4).join(' / ')}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/favicon|fonts\.g|cloudflareinsights|ERR_FAILED/.test(m.text())) errors.push(`[${w}] console ${p.url()}: ${m.text()}`); });
  p.on('requestfailed', (r) => { if (!/fonts\.g|cloudflareinsights|googletagmanager/.test(r.url())) if (r.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(`[${w}] reqfail ${r.url()} ${r.failure()?.errorText}`); });
  await p.evaluateOnNewDocument(({ H, theme, key, intro }) => {
    if (key) localStorage.setItem('sp-preview', H);
    if (theme && !sessionStorage.getItem('__t')) { localStorage.setItem('theme', theme); sessionStorage.setItem('__t', '1'); }
    if (!intro) sessionStorage.setItem('sp-intro', '1');
  }, { H, theme, key, intro });
  return p;
}

// a card's file: '1200x630' when it's there and the right size
export const size = async (u) => {
  const r = await fetch(B + u), b = r.ok ? new DataView(await r.arrayBuffer()) : null;
  if (!b) return `${u} ${r.status}`;
  if (b.getUint32(0) === 0x89504e47) return `${b.getUint32(16)}x${b.getUint32(20)}`; // PNG
  if (b.getUint16(0) !== 0xffd8) return 'not a picture';
  for (let i = 2; i < b.byteLength;) { // JPEG: the first frame header has the size
    const m = b.getUint8(i + 1);
    if (m >= 0xc0 && m <= 0xc3) return `${b.getUint16(i + 7)}x${b.getUint16(i + 5)}`;
    i += 2 + b.getUint16(i + 2);
  }
  return 'no size';
};

// what the picture on a card shows in words or colors that is no longer on the page
export const gone = (card, p) => p.evaluate((shows) => {
  const flat = (s) => s.replace(/[\s\u2060]+/g, ''), m = document.querySelector('main'), t = flat(m.textContent), h = m.innerHTML;
  return shows.filter((s) => !t.includes(flat(s)) && !h.includes('--c:' + s));
}, card.shows || []);

// in the page: everything that sticks out of the window sideways
export const audit = () => {
  const W = document.documentElement.clientWidth, out = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.sr-only,svg,.grain,.card,.loader,[hidden],.skip')) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!r.width || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    if (r.right > W + 1 || r.left < -1) {
      // skip things inside a horizontally scrolling or clipping box
      let a = el.parentElement, scroller = false; while (a) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') { scroller = true; break; } a = a.parentElement; }
      if (!scroller) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} [${Math.round(r.left)},${Math.round(r.right)}] "${(el.textContent || '').trim().slice(0, 30)}"`);
    }
  }
  return { sw: document.documentElement.scrollWidth, W, over: out.slice(0, 6), n: out.length };
};

// in the page: the left edge of column n (1-based) of the grid at this width, from the nav's .wrap. The checks send it
// to the page as text, so it can't use anything outside itself
export const colLeft = (n) => {
  const w = document.querySelector('header.wrap'), cs = getComputedStyle(w), root = getComputedStyle(document.documentElement);
  const L = w.getBoundingClientRect().left + parseFloat(cs.paddingLeft), W = w.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const cols = +root.getPropertyValue('--cols') || 12, g = parseFloat(root.getPropertyValue('--gutter')), c = (W - (cols - 1) * g) / cols;
  return L + (n - 1) * (c + g);
};

// (in the page) every pen arrow and connector on show, with how far its line stays from the two things it joins, in ems. Off: the ones whose
// ends aren't where they should be. The line is an outline, so its own points say where it is
export const penLines = () => {
  const seen = (e) => e && e.getClientRects().length > 0 && e.getBoundingClientRect().width > 0;
  const all = [...document.querySelectorAll('[data-pen][data-to]')].map((h) => ({ h, to: document.querySelector(h.dataset.to) })).filter((x) => seen(x.h) && seen(x.to)).map(({ h, to }) => {
    const em = parseFloat(getComputedStyle(h).fontSize), pts = [...h.querySelectorAll(':scope > svg.pen path')].flatMap((p) => { const m = p.getScreenCTM(); return [...(p.getAttribute('d') || '').matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [x * m.a + y * m.c + m.e, x * m.b + y * m.d + m.f]); });
    const far = (e) => { const r = e.getBoundingClientRect(); return pts.length ? +(Math.min(...pts.map(([x, y]) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)))) / em).toFixed(2) : null; };
    const frame = ((innerWidth < 768 && h.dataset.atPhone) || h.dataset.at) === 'frame' && to.parentElement.querySelector('img, video').getBoundingClientRect(), t = to.getBoundingClientRect(); // it stops on the picture's top edge, over its spot
    return { pen: h.dataset.pen, to: h.dataset.to, from: far(h), at: far(frame ? { getBoundingClientRect: () => new DOMRect(t.left, frame.top, t.width, 0) } : to) };
  });
  return { n: all.length, drawn: all.filter((x) => x.from !== null).length, off: all.filter((x) => x.from !== null && (x.from > .75 || x.at > .75)).map((x) => `${x.pen} ${x.to} ${x.from} ${x.at}`) };
};
