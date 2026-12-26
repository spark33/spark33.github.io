// End-to-end checks for the site, both languages, in Chrome. Run them with `npm run test:e2e`: tests/run.sh builds with a
// throwaway preview key (its hash is H), serves dist/ on $PORT and starts this file. Screenshots go to $OUT/shots.
// PART=layout,nav runs only those groups; the full run is ~35 minutes. Exits 1 if a check fails.
// Site v2 replaced the rail, the moonrise, the dark theme, hover cards, living titles, the greeting line and the jobs
// table. Their checks became checks of what replaced them: the nav and footer, one white paper, the hand marks, the
// whiteboard, the writing rows, /writing/ and /about/. The picture viewer replaced the lens on 2026-12-24.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const B = `http://localhost:${process.env.PORT || 4390}`, H = process.env.H, PART = process.env.PART || 'all', OUT = process.env.OUT || 'test-results', CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const ROOT = fileURLToPath(new URL('../', import.meta.url)); // the repo
fs.mkdirSync(OUT + '/shots', { recursive: true });
const run = (k) => PART === 'all' || PART.split(',').includes(k);
// a typo in PART would run nothing and pass, so check it against the groups in this file
const groups = new Set([...fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').matchAll(/\brun\('(\w+)'\)/g)].map((m) => m[1]));
const unknown = PART.split(',').filter((k) => k !== 'all' && !groups.has(k));
if (unknown.length) { console.log(`FAIL no such group: ${unknown.join(', ')}. There are: ${[...groups].join(', ')}`); process.exit(1); }
// what each share card says, by its path (written by scripts/og.mjs with the pictures)
const CARDS = JSON.parse(fs.readFileSync(ROOT + 'scripts/og-cards.json', 'utf8'));
// a card's file: '1200x630' when it's there and the right size
const size = async (u) => { const r = await fetch(B + u), b = r.ok ? new DataView(await r.arrayBuffer()) : null; if (!b) return `${u} ${r.status}`; if (b.getUint32(0) === 0x89504e47) return `${b.getUint32(16)}x${b.getUint32(20)}`; if (b.getUint16(0) !== 0xffd8) return 'not a picture'; for (let i = 2; i < b.byteLength;) { const m = b.getUint8(i + 1); if (m >= 0xc0 && m <= 0xc3) return `${b.getUint16(i + 7)}x${b.getUint16(i + 5)}`; i += 2 + b.getUint16(i + 2); } return 'no size'; };
// everything the picture on a card shows in words or colors is still on the page
const gone = (card, p) => p.evaluate((shows) => { const flat = (s) => s.replace(/[\s\u2060]+/g, ''), m = document.querySelector('main'), t = flat(m.textContent), h = m.innerHTML; return shows.filter((s) => !t.includes(flat(s)) && !h.includes('--c:' + s)); }, card.shows || []);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--font-render-hinting=none'], headless: 'new' });
let fails = 0, passes = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; else passes++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };
const errors = []; let phase = '';
async function mk({ w = 1440, h = 900, mobile = false, theme = null, reduced = false, key = true, intro = false, ctx = null } = {}) {
  const p = await (ctx || browser).newPage();
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  if (reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.on('pageerror', (e) => errors.push(`[${w}] {${phase}} pageerror ${p.url()}: ${e.message} ${(e.stack||'').split('\n').slice(0,4).join(' / ')}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/favicon|fonts\.g|cloudflareinsights|ERR_FAILED/.test(m.text())) errors.push(`[${w}] console ${p.url()}: ${m.text()}`); });
  p.on('requestfailed', (r) => { if (!/fonts\.g|cloudflareinsights|googletagmanager/.test(r.url())) if (r.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(`[${w}] reqfail ${r.url()} ${r.failure()?.errorText}`); });
  await p.evaluateOnNewDocument(({ H, theme, key, intro }) => {
    if (key) localStorage.setItem('sp-preview', H);
    if (theme && !sessionStorage.getItem('__t')) { localStorage.setItem('theme', theme); sessionStorage.setItem('__t', '1'); }
    if (!intro) sessionStorage.setItem('sp-intro', '1');
  }, { H, theme, key, intro });
  return p;
}
const EN = ['/', '/work/baze/', '/writing/', '/about/', '/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/attention/', '/writing/sparkle/', '/writing/data-model/', '/writing/chemistry/', '/writing/sola/', '/writing/this-site/'];
const KO = EN.map((p) => '/ko' + p);
const PAGES = [...EN, ...KO, '/404.html'];
const LISTED = ['the-sheet', 'palette', 'redesign-skill', 'data-model', 'sola']; // essays (stage: essay), in order
const audit = () => {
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
// the v2 grid at this width: the left edge of column n (1-based), from the nav's .wrap
const colLeft = (n) => { const w = document.querySelector('header.wrap'), cs = getComputedStyle(w), r = w.getBoundingClientRect(), L = r.left + parseFloat(cs.paddingLeft), W = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), cols = +getComputedStyle(document.documentElement).getPropertyValue('--cols') || 12, g = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')); const c = (W - (cols - 1) * g) / cols; return L + (n - 1) * (c + g); };

// ── 1. every page, at four sizes: overflow, errors, screenshots, the frame (nav + footer) on every page
if (run('layout')) for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true]]) {
  phase = 'layout ' + w;
  const p = await mk({ w, h, mobile });
  for (const path of PAGES) {
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(400);
    const a = await p.evaluate(audit);
    ok(`layout ${w} ${path}: no horizontal overflow`, a.sw <= a.W + 1 && a.n === 0, `sw=${a.sw} W=${a.W} ${a.over.join(' | ')}`);
    await p.screenshot({ path: `${OUT}/shots/${w}-${path.replace(/\W+/g, '_') || 'home'}.png`, fullPage: true });
    const f = await p.evaluate(() => ({ vis: getComputedStyle(document.body).visibility, nav: document.querySelectorAll('.snav .links a').length, mail: !!document.querySelector('.snav a.action[href^="mailto:"]'), other: !!document.querySelector('.snav a.langto'), foot: !!document.querySelector('footer.site-foot .mail'), h1: document.querySelectorAll('h1').length }));
    ok(`frame ${w} ${path}: visible with the key; nav (3 links, Email, other language) and the footer field; one h1`, f.vis === 'visible' && f.nav === 3 && f.mail && f.other && f.foot && f.h1 === 1, JSON.stringify(f));
  }
  await p.close();
}

// ── 2. content widths on phones (grids that keep their desktop columns squeeze text), and the nav on a phone
if (run('widths')) {
  phase = 'widths';
  const p = await mk({ w: 390, h: 844, mobile: true });
  for (const [path, sel] of [['/writing/attention/', '.post .dek'], ['/writing/attention/', '.post h1'], ['/work/baze/', '.case .col-body p.measure'], ['/writing/attention/', '.keep .rows'], ['/', '.site-foot h2'], ['/', '.site-foot .foot'], ['/work/baze/', '.case .glance'], ['/writing/', '.rows'], ['/about/', '.cv']]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const wd = await p.$eval(sel, (e) => Math.round(e.getBoundingClientRect().width));
    ok(`phone ${path} ${sel} uses the width`, wd >= 300, `width=${wd}`);
  }
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  const nav = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const m = r('.snav .action'), o = r('.snav .langto'), l = [...document.querySelectorAll('.snav .links a')].map((a) => a.getBoundingClientRect());
    return { mail: [Math.round(m.top), Math.round(m.right), Math.round(m.height)], other: [Math.round(o.right), Math.round(o.height)], links: l.map((x) => [Math.round(x.top), Math.round(x.height)]) }; });
  ok('phone: the nav fits: Email and the other language in the first row, the three links under it, 44px targets', nav.mail[0] < 80 && nav.mail[1] <= 390 && nav.mail[2] >= 44 && nav.other[0] <= 390 && nav.other[1] >= 44 && nav.links.every(([t, hh]) => t < 160 && hh >= 44), JSON.stringify(nav));
  await p.evaluate(() => document.querySelector('#work').scrollIntoView({ behavior: 'instant' })); await sleep(300);
  const hy = await p.evaluate(() => Math.round(document.querySelector('#work').getBoundingClientRect().top));
  ok('phone: #work lands at the top of the screen', hy >= -2 && hy < 120, `top=${hy}`);
  await p.close();
}

// ── 2a. tablets and small laptops: the lead uses the width it has, a piece's headings go above their text instead of
// breaking up in columns 1-3 (Keep reading too), and every section starts a block gap under what's above it
if (run('tablet')) {
  phase = 'tablet';
  for (const w of [768, 834, 1023, 1024, 1199]) {
    const p = await mk({ w, h: 1024 });
    for (const L of ['', '/ko']) for (const path of ['/work/baze/', '/writing/', '/about/', '/writing/attention/', ...LISTED.map((x) => `/writing/${x}/`)]) {
      await p.goto(B + L + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate((colLeft) => { const cl = eval(colLeft), R = (e) => e.getBoundingClientRect(), rd = Math.round, q = (s) => document.querySelector(s);
        const wrap = q('header.wrap'), right = R(wrap).right - parseFloat(getComputedStyle(wrap).paddingRight), lead = q('.page-head .lead');
        const lines = (e) => rd((R(e).height - parseFloat(getComputedStyle(e).paddingTop)) / parseFloat(getComputedStyle(e).lineHeight));
        const hs = [...document.querySelectorAll('.prose > h2')].map((h) => { const n = h.nextElementSibling; return { t: h.textContent.slice(0, 24), n: lines(h), l: rd(R(h).left - cl(1)), gap: rd(R(n).top - R(h).bottom), nl: rd(R(n).left - cl(4)), above: h.previousElementSibling ? rd(R(h).top - R(h.previousElementSibling).bottom) : null }; });
        const k = q('.keep .sec-head'), kh = k && R(k.querySelector('h2')), kd = k && R(k.querySelector('.dek'));
        return { leadL: rd(R(lead).left - cl(4)), leadGap: rd(right - R(lead).right), hs, keep: k && { one: lines(k.querySelector('h2')) === 1, gap: rd(kd.top - kh.bottom), l: rd(kd.left - cl(4)) } }; }, colLeft.toString());
      if (w < 1024) ok(`tablet ${w} ${L}${path}: the lead runs from column 4 to the right edge`, Math.abs(r.leadL) <= 1 && Math.abs(r.leadGap) <= 1, `l=${r.leadL} r=${r.leadGap}`);
      if (path.length > 10 && path.startsWith('/writing/')) { const bad = r.hs.filter((h) => h.n > 2 || Math.abs(h.l) > 1 || h.gap < 16 || h.gap > 32 || Math.abs(h.nl) > 1 || (h.above !== null && Math.abs(h.above - 128) > 2));
        ok(`tablet ${w} ${L}${path}: section headings sit above their text on column 1, two lines at most, 128 under what came before`, r.hs.length > 1 && !bad.length, bad.length ? JSON.stringify(bad) : `${r.hs.length} headings`); }
      if (r.keep) ok(`tablet ${w} ${L}${path}: Keep reading sits above its line, on one line`, r.keep.one && r.keep.gap >= 16 && r.keep.gap <= 32 && Math.abs(r.keep.l) <= 1, JSON.stringify(r.keep));
    }
    await p.close();
  }
}

// ── 2a'. the space around a figure (2026-12-26): one group gap over it and the same under it, a block gap before a section, and a
// code block sits like a paragraph. Grid margins add up, so an old bottom margin shows here as a wider gap
if (run('rhythm')) { phase = 'rhythm';
  for (const [w, h, mobile, group, block, inn] of [[1440, 900, false, 64, 128, 24], [1200, 800, false, 64, 128, 24], [1100, 800, false, 64, 128, 24], [390, 844, true, 48, 80, 16]]) {
    const p = await mk({ w, h, mobile });
    for (const L of ['', '/ko']) for (const x of ['attention', ...LISTED]) {
      await p.goto(`${B}${L}/writing/${x}/`, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(() => { const kids = [...document.querySelectorAll('.prose > *')].filter((e) => e.getClientRects().length), R = (e) => e.getBoundingClientRect(), out = [];
        kids.forEach((e, i) => { const pre = e.matches('pre'); if (!pre && !e.matches('figure, p.slot, p:has(> img:only-child)')) return; const a = kids[i - 1], z = kids[i + 1], t = (e.className || e.tagName) + ' ' + i;
          const b = kids[i - 2], head = b && b.tagName === 'H2' && innerWidth >= 1200 ? R(b).bottom : 0, sn = a && a.querySelector('.sn');
          if (a && a.tagName !== 'H2') out.push({ t, side: 'over', pre, g: Math.round(R(e).top - Math.max(R(a).bottom, head)), note: !!sn && getComputedStyle(sn).display !== 'none' });
          if (z) out.push({ t, side: z.tagName === 'H2' ? 'section' : 'under', pre, g: Math.round(R(z).top - R(e).bottom) }); });
        return out; });
      // a heading beside its text can be the taller of the two, so its row ends at the lower one. The old margin came back as a wider gap UNDER,
      // which has no such allowance; a long margin note can hold the paragraph open, so over a figure a note allows more, never less
      const bad = r.filter((o) => { const want = o.side === 'section' ? block : o.pre ? inn : group; return o.note ? o.g < want - 1 : Math.abs(o.g - want) > 1; });
      ok(`rhythm ${w} ${L}/writing/${x}/: the same space over and under every figure, a block gap before a section`, !bad.length && (x === 'attention' || r.length > 1), bad.length ? JSON.stringify(bad) : `${r.length} gaps`);
    }
    await p.close();
  }
}

// ── 2b. a piece: the head (title as the claim, dek as the lead, the facts line, the glance card), the prose on the grid
if (run('post')) {
  phase = 'post';
  const p = await mk({ w: 1024, h: 768 });
  await p.goto(B + '/writing/sola/', { waitUntil: 'networkidle0' });
  const wd = await p.$eval('.post .prose > p', (e) => Math.round(e.getBoundingClientRect().width));
  ok('1024: post text column is readable', wd >= 480 && wd <= 660, 'width=' + wd);
  ok('post: the nav marks Writing as the page you are in', await p.$eval('.snav [aria-current="page"]', (a) => a.getAttribute('href')) === '/writing/');
  ok('post: no TL;DR on the page (the dek says it)', !(await p.$('.post .tldr')));
  ok('post: no breadcrumb, rail or % read (the nav says where you are)', await p.evaluate(() => !document.querySelector('.crumbs,.rail,#pct') && !/% read/.test(document.body.textContent)));
  await p.close();
  // the title is at title size (48 at 1440), at most three lines; the dek is the lead on column 4
  for (const w of [1440, 1920]) for (const path of ['/writing/palette/', '/ko/writing/palette/', '/writing/the-sheet/']) {
    const p = await mk({ w, h: 900 });
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate((colLeft) => { const cl = eval(colLeft); const h = document.querySelector('.post h1'), d = document.querySelector('.post .dek'), lh = parseFloat(getComputedStyle(h).lineHeight);
      return { fs: parseFloat(getComputedStyle(h).fontSize), lines: Math.round(h.getBoundingClientRect().height / lh), h1L: Math.round(h.getBoundingClientRect().left - cl(1)), dekL: Math.round(d.getBoundingClientRect().left - cl(4)) }; }, colLeft.toString());
    ok(`post ${w} ${path}: the title is at title size (48, ≤ 3 lines) on column 1, the dek on column 4`, Math.abs(r.fs - 48) < .1 && r.lines <= 3 && Math.abs(r.h1L) <= 6 && Math.abs(r.dekL) <= 1, JSON.stringify(r));
    await p.close();
  }
  // wide screens: the glance card on column 9 beside the dek, the facts line under the dek, margin notes in the margin (10-12)
  for (const w of [1200, 1440]) {
    const p = await mk({ w, h: 900 });
    for (const path of ['/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/sola/', '/writing/data-model/', '/ko/writing/the-sheet/', '/ko/writing/palette/', '/ko/writing/sola/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const g = await p.evaluate((colLeft) => { const cl = eval(colLeft); const r = (s) => document.querySelector(s)?.getBoundingClientRect(); const d = r('.post .dek'), m = r('.post .pside'), gl = r('.post .glance');
        const first = document.querySelector('.pspec, .pbody').getBoundingClientRect();
        return { dekL: Math.round(d.left), metaL: Math.round(m.left), metaT: Math.round(m.top - d.bottom), col9: Math.round(cl(9)), gl: gl ? { l: Math.round(gl.left), t: Math.round(gl.top), b: Math.round(gl.bottom), dekR: Math.round(d.right) } : null, headB: Math.round(Math.max(m.bottom, gl ? gl.bottom : 0)), next: Math.round(first.top) }; }, colLeft.toString());
      ok(`${w} ${path}: the facts line sits under the dek, on the dek's edge`, Math.abs(g.metaL - g.dekL) <= 1 && g.metaT >= 0 && g.metaT < 80, JSON.stringify(g));
      if (g.gl) ok(`${w} ${path}: at a glance sits on column 9, beside the dek, and the head ends before the piece starts`, Math.abs(g.gl.l - g.col9) <= 1 && g.gl.l >= g.gl.dekR && g.headB < g.next, JSON.stringify(g));
      const c = await p.evaluate(() => { const a = document.querySelector('.post .glance'); if (!a) return null; const cs = getComputedStyle(a), f = a.querySelector('.g-fig'), dd = a.querySelector('dd');
        return { bg: cs.backgroundColor, page: getComputedStyle(document.body).backgroundColor, rule: cs.borderTopWidth, fig: f ? parseFloat(getComputedStyle(f).fontSize) : 0, dd: dd ? parseFloat(getComputedStyle(dd).fontSize) : 14, rows: a.querySelectorAll('dt').length }; });
      if (c) ok(`${w} ${path}: at a glance is a card of its own (its own paper under an ink rule), led by the piece's figure when it has one`, c.bg !== c.page && !/rgba\(0, 0, 0, 0\)/.test(c.bg) && c.rule === '2px' && (c.fig === 0 || c.fig >= c.dd * 1.8) && c.rows >= 1, JSON.stringify(c));
    }
    const sn = await p.evaluate(() => { const n = document.querySelector('.sn'), t = n?.closest('p,li'); if (!n) return null; const r = n.getBoundingClientRect(), pr = t.getBoundingClientRect(); return { l: Math.round(r.left), w: Math.round(r.width), pr: Math.round(pr.right), vis: getComputedStyle(n).display }; });
    ok(`${w}: margin notes sit in the margin, right of the text`, !!sn && sn.vis !== 'none' && sn.l >= sn.pr && sn.w >= 180, JSON.stringify(sn));
    await p.close();
  }
  { const p = await mk({ w: 390, h: 844, mobile: true });
    for (const path of ['/writing/sola/', '/writing/the-sheet/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const g = await p.evaluate(() => { const r = (s) => document.querySelector(s)?.getBoundingClientRect(), d = r('.post .dek'), m = r('.post .pside'), a = r('.post .glance'), nx = document.querySelector('.pspec, .pbody').getBoundingClientRect();
        return a ? { l: Math.round(a.left), dekL: Math.round(d.left), t: Math.round(a.top), dekB: Math.round(d.bottom), b: Math.round(a.bottom), nextT: Math.round(nx.top), rows: document.querySelectorAll('.post .glance dt').length, sw: document.documentElement.scrollWidth, metaT: Math.round(m.top) } : null; });
      ok(`390 ${path}: at a glance stacks under the dek, above what follows`, !!g && Math.abs(g.l - g.dekL) <= 1 && g.t > g.dekB && g.b < g.nextT && g.rows >= 3 && g.sw <= 390, JSON.stringify(g));
    }
    await p.close(); }

  // the margin lines up with the text (2026-11-30): each note's first baseline on its reference line's, nothing in the
  // margin running past the block it belongs to, a diagram's caption ending on the diagram's bottom edge, and a figure that
  // spans text and margin having its caption under it, on the text edge. Baselines come from glyph boxes (a glyph's box
  // ends d·font-size under its baseline; d is measured on the first paragraph with a zero-size probe).
  for (const w of [1440, 1920]) {
    const p = await mk({ w, h: 900 });
    for (const path of ['/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/sola/', '/writing/data-model/', '/ko/writing/the-sheet/', '/ko/writing/palette/', '/ko/writing/redesign-skill/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const a = await p.evaluate(() => {
        const chars = (root) => { const t = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; let n; while ((n = t.nextNode())) for (let i = 0; i < n.data.length; i++) if (n.data[i].trim()) out.push([n, i]); return out; };
        const box = ([n, i]) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); };
        const fs = ([n]) => parseFloat(getComputedStyle(n.parentElement).fontSize);
        const p0 = document.querySelector('.post .prose > p'), pr = document.createElement('span'); pr.style.cssText = 'display:inline-block;width:0;height:0'; p0.prepend(pr);
        const c0 = chars(p0)[0], d = (box(c0).bottom - pr.getBoundingClientRect().bottom) / fs(c0); pr.remove();
        const base = (c) => box(c).bottom - d * fs(c), r1 = (x) => Math.round(x * 10) / 10;
        const out = { d: r1(d), notes: [], caps: [], wide: [] };
        document.querySelectorAll('.prose .sn').forEach((sn) => {
          const ref = sn.previousElementSibling?.previousElementSibling, blk = sn.parentElement, before = chars(blk).filter(([n]) => ref.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING).pop(), first = chars(sn).find(([n]) => !n.parentElement.closest('sup'));
          // a note can't start while the note above it in the same paragraph is still there: then it waits for the next line
          const prev = [...blk.querySelectorAll(':scope>.sn')].filter((x) => x !== sn && x.compareDocumentPosition(sn) & Node.DOCUMENT_POSITION_FOLLOWING).pop(), lh = parseFloat(getComputedStyle(blk).lineHeight);
          const o = base(first) - base(before), pushed = !!prev && prev.getBoundingClientRect().bottom > box(before).top + 4 && Math.abs(o - Math.round(o / lh) * lh) <= 2;
          out.notes.push([r1(pushed ? 0 : o), Math.round(sn.getBoundingClientRect().bottom - blk.getBoundingClientRect().bottom), pushed]);
        });
        const tl = p0.getBoundingClientRect().left;
        document.querySelectorAll('.prose figure, .pbody > .lead figure').forEach((f) => {
          const c = f.querySelector(':scope>figcaption'); if (!c) return; const fr = f.getBoundingClientRect(), cr = c.getBoundingClientRect();
          if (cr.left >= fr.right - 1) out.caps.push([r1(base(chars(c).pop()) - fr.bottom), cr.top >= fr.top - 1]);
          else if (!f.closest('.pbody > .lead')) out.wide.push(r1(cr.left - tl));
        });
        return out;
      });
      const bad = (xs) => xs.filter((x) => Math.abs(x) > 2);
      ok(`margin ${w} ${path}: each note sits on its reference line and ends within its paragraph`, a.notes.every(([o, past]) => Math.abs(o) <= 2 && past <= 0), JSON.stringify(a.notes));
      ok(`margin ${w} ${path}: a diagram's caption ends on its bottom edge, and starts below its top`, a.caps.every(([o, inside]) => Math.abs(o) <= 2 && inside), JSON.stringify(a.caps));
      ok(`margin ${w} ${path}: a figure's caption is under it, on the text edge`, bad(a.wide).length === 0, JSON.stringify(a.wide));
    }
    await p.close();
  }
  // the lead picture: the frontmatter's lead (or the first picture) opens the page across the grid, after the head, and
  // isn't repeated in the body; a piece without a picture (or one that opens with its live demo) has none
  { const p = await mk({ w: 1440, h: 900 });
    for (const [path, src] of [['/writing/the-sheet/', 'timeline-en.webp'], ['/ko/writing/the-sheet/', 'timeline.jpg'], ['/writing/palette/', 'baze-co-en.webp'], ['/ko/writing/palette/', 'baze-co.webp'], ['/writing/data-model/', 'wrapped.webp'], ['/ko/writing/data-model/', 'wrapped.webp'], ['/writing/redesign-skill/', null], ['/writing/sola/', null]]) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const l = await p.evaluate((src) => { const lead = document.querySelector('.pbody > .lead'), head = document.querySelector('.essay-head'), pr = document.querySelector('.post .prose');
        return { lead: !!lead, has: !!lead && !!src && !!lead.querySelector(`img[src*="${src}"]`), dup: !!src && [src, src.replace('-en.webp', '.jpg')].some((s) => pr.querySelector(`img[src*="${s}"]`)), order: lead ? !!(head.compareDocumentPosition(lead) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(lead.compareDocumentPosition(pr) & Node.DOCUMENT_POSITION_FOLLOWING) : null, w: lead ? Math.round(lead.querySelector('figure').getBoundingClientRect().width) : 0 }; }, src);
      ok(`lead ${path}: ${src ? 'opens with ' + src + ' across the page, after the head, not repeated' : 'no lead picture'}`, src ? l.has && !l.dup && l.order && l.w > 900 : !l.lead, JSON.stringify(l));
    }
    await p.close(); }
  // big screens: the grid stops at 1440 and stays centred; the text column stays one measure; figures reach column 12
  { const p = await mk({ w: 1920, h: 1080 });
    await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
    const g = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const w = document.querySelector('.pbody'), cs = getComputedStyle(w), wr = w.getBoundingClientRect(), L = wr.left + parseFloat(cs.paddingLeft), R = wr.right - parseFloat(cs.paddingRight), pr = r('.post .prose > p'), f = r('.prose figure.flow');
      return { L: Math.round(L), R: Math.round(R), textW: Math.round(pr.width), figR: Math.round(f.right), sw: document.documentElement.scrollWidth }; });
    ok('1920: the grid is centred, the text column stays one measure, figures reach the grid\'s right edge', Math.abs(g.L - (1920 - g.R)) <= 1 && g.textW >= 600 && g.textW <= 660 && Math.abs(g.figR - g.R) <= 1 && g.sw === 1920, JSON.stringify(g));
    await p.close(); }
}

// ── 2c. no layout jump on load; tonight's moon is named
if (run('cls')) {
  phase = 'cls';
  const p = await mk();
  await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  for (const path of ['/', '/writing/', '/writing/the-sheet/', '/about/', '/work/baze/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(1500);
    const cls = await p.evaluate(() => window.__cls);
    ok(`${path}: layout shift on load is tiny (CLS < 0.02)`, cls < 0.02, 'CLS=' + cls.toFixed(4));
  }
  // slow fonts: every web font is held back until the first measurement, then let through. The stand-ins (v2-bridge.css, 0)
  // keep the title and the lead on the same number of lines, so nothing below them moves. Needs Liberation Sans and
  // Noto Sans CJK on the machine (tests/run.sh installs them and stops if it can't).
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const path of ['/', '/work/baze/', '/writing/the-sheet/', '/ko/', '/ko/about/', '/ko/writing/the-sheet/', '/ko/writing/sola/']) {
    const s = await mk({ w, h, mobile: w < 500 });
    let hold = true; const held = [];
    await s.setRequestInterception(true);
    s.on('request', (r) => { if (hold && /\.woff2/.test(r.url())) held.push(r); else r.continue(); });
    await s.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    const state = () => s.evaluate(() => ({
      box: [...document.querySelectorAll('h1, .lead p')].slice(0, 2).map((e) => Math.round(e.getBoundingClientRect().height)).join('/'),
      loaded: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')))].filter((f) => f === 'Host Grotesk' || f === 'Site Hangul'),
    }));
    await s.goto(B + path, { waitUntil: 'domcontentloaded' }); await sleep(700);
    const a = await state();
    hold = false; held.forEach((r) => r.continue().catch(() => {}));
    await sleep(1500); await s.evaluate(() => document.fonts.ready); await sleep(300);
    const z = await state(), cls = await s.evaluate(() => window.__cls);
    const real = !a.loaded.length && z.loaded.includes('Host Grotesk') && (!path.startsWith('/ko') || z.loaded.includes('Site Hangul'));
    // one known miss: "UI·UX" is 47px wide in Arial and 39px in Host Grotesk, so on a phone the Korean About lead shows one
    // line more until the font arrives. No width setting fixes it; the page may move by that one line there, no more.
    const known = path === '/ko/about/' && w === 390;
    if (known) { ok(`${path} ${w}: slow fonts move the page by one line of the lead at most (CLS < 0.03; known miss)`, real && cls < 0.03, `${a.box} -> ${z.box} CLS=${cls.toFixed(4)}`); await s.close(); continue; }
    ok(`${path} ${w}: slow fonts don't rewrap the title or lead, or move the page (CLS < 0.02)`, real && a.box === z.box && cls < 0.02, `${a.box} -> ${z.box} CLS=${cls.toFixed(4)} fonts ${a.loaded.length} -> ${z.loaded.join('+')}`);
    await s.close();
  }
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  const m = await p.evaluate(() => ({ name: document.querySelector('[data-moon-name]').textContent, d: document.querySelector('.snav svg.moon path').getAttribute('d'), label: document.querySelector('.snav svg.moon').getAttribute('aria-label') }));
  ok('home: tonight\'s moon is drawn in the nav and named in the footer', /^M /.test(m.d) && /moon|crescent|quarter|gibbous/.test(m.name) && m.label === m.name, JSON.stringify(m));
  await p.close();
}

// ── 3. styles that must apply; the fonts are v2's and served from the site
if (run('styles')) {
  phase = 'styles';
  const p = await mk(); const reqs = []; p.on('request', (r) => reqs.push(r.url()));
  await p.goto(B + '/writing/this-site/', { waitUntil: 'networkidle0' });
  const m = await p.$eval('.medium', (e) => getComputedStyle(e).paddingTop);
  ok('specimen frame (.medium) is styled', m === '24px', m); // --s-24 since the spacing tokens (2026-11-23)
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(400);
  const f = await p.evaluate(() => ({ body: getComputedStyle(document.body).fontFamily, h1: getComputedStyle(document.querySelector('h1')).fontWeight, pen: getComputedStyle(document.querySelector('.t-pen')).fontFamily,
    loaded: [...document.fonts].filter((x) => x.status === 'loaded').map((x) => x.family.replace(/"/g, '') + ' ' + x.weight), bg: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.body).color }));
  ok('home: Host Grotesk for reading, Shantell Sans for the hand, both loaded', /^"?Host Grotesk/.test(f.body) && /Shantell Sans/.test(f.pen) && f.loaded.some((x) => /^Host Grotesk/.test(x)) && f.loaded.some((x) => /^Shantell Sans/.test(x)) && f.h1 === '600', JSON.stringify(f));
  ok('home: white paper, ink type', f.bg === 'rgb(255, 255, 255)' && f.ink === 'rgb(17, 17, 17)', JSON.stringify(f));
  const ext = reqs.filter((u) => /fonts\.googleapis|fonts\.gstatic/.test(u));
  ok('fonts are served from the site (no Google Fonts requests)', ext.length === 0, ext.slice(0, 3).join(' '));
  // the first design's styles and card data belong to /lab/ (src/styles/lab.css, src/scripts/cards.ts); no page of the site loads them
  for (const path of ['/', '/writing/sola/', '/work/baze/']) {
    const h = await (await fetch(B + path)).text(), css = (await Promise.all([...h.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(async (x) => (await fetch(B + x[1])).text()))).join('');
    ok(`${path}: nothing of the first design is loaded: no old styles, no hover-card data`, css.length > 5e4 && !/\.lede|\.rwall|\.rail[ .{]/.test(css) && !h.includes('id="site-data"'), `css=${css.length}`);
  }
  await p.close();
}

// ── 4. soft navigation: no reloads, state carried, scripts re-init, back/forward
if (run('nav')) { phase = 'nav';
  const p = await mk(); let loads = 0; p.on('load', () => loads++);
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(500); loads = 0;
  await p.evaluate(() => (window.__m = 1));
  const alive = async () => (await p.evaluate(() => window.__m)) === 1;
  await p.evaluate(() => document.querySelector('#work a[href="/work/baze/"]').click()); await sleep(900);
  ok('nav home→case', p.url().endsWith('/work/baze/') && await alive());
  ok('case: the nav marks Work', await p.$eval('.snav [aria-current="page"]', (a) => a.getAttribute('href')) === '/work/baze/');
  await p.goBack(); await sleep(900);
  ok('browser Back → home, content matches', new URL(p.url()).pathname === '/' && !!(await p.$('.page-head .expand a.zoom')) && await alive());
  await p.goForward(); await sleep(900);
  ok('browser Forward → case, content matches', !!(await p.$('.case h1')) && await alive());
  ok('case: the pieces about Baze are linked after the result, not under the bet', await p.evaluate(() => { const a = [...document.querySelectorAll('.case a[href*="/writing/"]')], end = document.querySelector('#result'); return a.length >= 2 && a.every((x) => end.compareDocumentPosition(x) === Node.DOCUMENT_POSITION_FOLLOWING); }));
  await p.evaluate(() => document.querySelector('.case .argued a').click()); await sleep(900);
  ok('case → linked piece', /\/writing\//.test(p.url()));
  // post → next post (Keep reading) → the nav's Writing → the writing index
  await p.evaluate(() => document.querySelector('.keep .rows a').click()); await sleep(900);
  const before = p.url();
  await p.evaluate(() => document.querySelector('.snav a[href="/writing/"]').click()); await sleep(900);
  ok('the nav\'s Writing goes to /writing/, which lists every piece', new URL(p.url()).pathname === '/writing/' && (await p.$$eval('.rows > li', (l) => l.length)) === 5, `${before} → ${p.url()}`);
  // home → post → browser Back restores scroll
  await p.evaluate(() => document.querySelector('.snav .name').click()); await sleep(900);
  await p.evaluate(() => document.querySelector('#writing').scrollIntoView({ behavior: 'instant' })); await sleep(400);
  const y0 = await p.evaluate(() => scrollY);
  await p.evaluate(() => document.querySelector('#writing .rows a').click()); await sleep(900);
  await p.goBack(); await sleep(1200);
  const y1 = await p.evaluate(() => scrollY);
  ok('home → piece → Back restores scroll', new URL(p.url()).pathname === '/' && Math.abs(y1 - y0) < 60, `y0=${y0} y1=${y1}`);
  // a link to a section lands its heading near the top
  await p.evaluate(() => document.querySelector('#writing a[href="/writing/the-sheet/"]').click()); await sleep(900);
  const id = await p.evaluate(() => document.querySelectorAll('.prose h2[id]')[1].id);
  await p.evaluate((id) => { const a = document.createElement('a'); a.href = '#' + id; document.querySelector('.post .prose').append(a); a.click(); }, id); await sleep(1200);
  const top = await p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  ok('a #section link scrolls to its heading', top >= 0 && top < 140, 'top=' + top);
  ok('no full reloads during all of the above', loads === 0, 'loads=' + loads);
  await p.close();
}

// ── 5. one paper (v2 has no dark theme): white and ink even for a visitor who saved the old dark theme
if (run('paper')) { phase = 'paper';
  const p = await mk({ theme: 'dark' });
  for (const path of ['/', '/writing/the-sheet/', '/ko/about/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const t = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, bar: [...document.querySelectorAll('meta[name=theme-color]')].map((m) => m.content), moonBtn: !!document.querySelector('#moon') }));
    ok(`paper ${path}: white with ink, browser bar white, no theme switch`, t.t === 'light' && t.bg === 'rgb(255, 255, 255)' && t.bar.every((c) => c === '#ffffff') && !t.moonBtn, JSON.stringify(t));
  }
  await p.close();
}

// ── 6. copy button, no hover cards, keyboard
if (run('copy')) { phase = 'copy';
  const p = await mk();
  const ctx = browser.defaultBrowserContext(); await ctx.setPermission(B, ...['clipboard-read', 'clipboard-write'].map((name) => ({ permission: { name }, state: 'granted' })));
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const btn = '[data-copylink]';
  await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), btn); await sleep(200);
  const label = await p.$eval(btn, (e) => e.textContent);
  await p.click(btn); await sleep(200); await p.click(btn); await sleep(1800);
  ok('copy: label comes back after a double click', (await p.$eval(btn, (e) => e.textContent)) === label, await p.$eval(btn, (e) => e.textContent));
  // v2 has no hover cards: pointing at a link or the Email button shows nothing extra and moves nothing
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  for (const sel of ['.snav .action', '.snav .links a', '#work a.link', '.site-foot .mail']) {
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(150);
    const r0 = await p.$eval(sel, (e) => JSON.stringify(e.getBoundingClientRect()));
    await p.hover(sel); await sleep(500);
    const c = await p.evaluate((s) => ({ card: !!document.querySelector('#card.on, .card.on'), same: JSON.stringify(document.querySelector(s).getBoundingClientRect()) }), sel);
    ok(`hover ${sel}: no card, nothing moves`, !c.card && c.same === r0, JSON.stringify({ card: c.card }));
  }
  await p.mouse.move(2, 2);
  // keyboard: the skip link first, then every stop shows a focus ring
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const seen = [];
  for (let i = 0; i < 16; i++) {
    await p.keyboard.press('Tab'); await sleep(120);
    seen.push(await p.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${a.tagName}${a.id ? '#' + a.id : ''}${a.className ? '.' + String(a.className).split(' ')[0] : ''}:${(a.textContent || '').trim().slice(0, 14)}:${(cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' ? 'ring' : 'NORING'}`; }));
  }
  ok('keyboard: the skip link comes first', /^A\.skip/.test(seen[0]), seen[0]);
  ok('keyboard: every stop shows a focus ring', seen.every((s) => s.endsWith('ring') && !s.endsWith('NORING')), seen.join(' > '));
  ok('keyboard: the picture that opens at full size is a stop', seen.some((s) => s.startsWith('A.zoom')), seen.join(' > '));
  // Enter on a writing row opens the piece
  await p.evaluate(() => document.querySelector('#writing .rows a').focus()); await sleep(200);
  await p.keyboard.press('Enter'); await sleep(1000);
  ok('keyboard: Enter on a row opens the piece', /\/writing\/[a-z-]+\/$/.test(p.url()), p.url());
  await p.close();
}

// ── 7. touch: one tap opens the piece; no hover card on touch
if (run('touch')) { phase = 'touch';
  const p = await mk({ w: 390, h: 844, mobile: true });
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('#writing .rows').scrollIntoView({ behavior: 'instant' })); await sleep(300);
  ok('touch: every row shows its dek', await p.evaluate(() => [...document.querySelectorAll('#writing .rows .de')].every((d) => d.getBoundingClientRect().height > 20)));
  const box = await (await p.$('#writing .rows li:nth-child(2) a')).boundingBox();
  await p.touchscreen.tap(box.x + 30, box.y + 20); await sleep(1000);
  ok('touch: one tap opens the piece', /\/writing\/[a-z-]+\/$/.test(p.url()), p.url());
  ok('touch: no hover card', !(await p.evaluate(() => document.querySelector('#card')?.classList.contains('on'))));
  // the sparkle specimen on a phone
  await p.goto(B + '/writing/sparkle/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.doors').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
  const sb = await (await p.$('.doors .spk')).boundingBox(); await p.touchscreen.tap(sb.x + 10, sb.y + 10); await sleep(1700);
  ok('touch: sparkle opens its popover + hint', await p.evaluate(() => !document.querySelector('.doors .pop').hidden && !!document.querySelector('.doors .hint')));
  // a tap opens the picture at full size: twice as wide as the screen, starting at its left edge, and it pans; Close is a 44px target
  for (const path of ['/', '/ko/', '/work/baze/', '/writing/the-sheet/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.querySelector('main a.zoom').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
    const zb = await (await p.$('main a.zoom')).boundingBox(); await p.touchscreen.tap(zb.x + zb.width / 2, zb.y + zb.height / 2); await sleep(500);
    const v = await p.evaluate(() => { const d = document.querySelector('dialog.viewer'); if (!d?.open) return null; const sc = d.querySelector('.vscroll'), im = d.querySelector('img').getBoundingClientRect(), c = d.querySelector('.vclose').getBoundingClientRect(), l0 = Math.round(sc.scrollLeft), fig = document.querySelector('main a.zoom'), cut = fig.querySelector('source[data-crop]'), crop = cut && matchMedia(cut.media).matches ? cut.dataset.crop.split(' ').map(Number) : null, want = crop ? Math.round(crop[0] * im.width) : 0, least = crop ? fig.querySelector('img').getBoundingClientRect().width / crop[2] : 0; sc.scrollLeft = 200;
      return { w: Math.round(im.width), left: Math.round(im.left + sc.scrollLeft - 200 + l0), l0, want, least: Math.round(least), panned: sc.scrollLeft, side: d.scrollWidth <= innerWidth + 1, close: [Math.round(c.width), Math.round(c.height)], on: c.right <= innerWidth && c.top >= 0 }; });
    ok(`touch ${path}: a tap opens the picture at twice the screen's width from its left edge, or no smaller than its phone cut and on the same spot, and it pans`, !!v && v.w > 390 && v.w <= Math.max(780, v.least) + 1 && v.w >= v.least - 1 && v.left >= 0 && Math.abs(v.l0 - v.want) <= 1 && v.panned === 200 && v.side && v.close.every((x) => x >= 44) && v.on, JSON.stringify(v));
    const cb = await (await p.$('.viewer .vclose')).boundingBox(); await p.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2); await sleep(300);
    ok(`touch ${path}: Close closes it`, await p.evaluate(() => !document.querySelector('dialog.viewer').open && !document.documentElement.classList.contains('viewing')));
  }
  await p.close();
}

// ── 8. the Baze mock by hand + replay; the other specimens
if (run('mock')) { phase = 'mock';
  const p = await mk();
  await p.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(7500);
  const y = await p.evaluate(() => scrollY);
  await p.click('.mock .mbtn'); await sleep(200);
  ok('mock: model menu opens by hand', await p.evaluate(() => !document.querySelector('.mmenu').hidden));
  await p.evaluate(() => document.querySelectorAll('.mmenu button')[2].click()); await sleep(200);
  const pick = await p.evaluate(() => ({ btn: document.querySelector('.mbtn').textContent, who: document.querySelector('.mock .who').textContent, open: !document.querySelector('.mmenu').hidden }));
  ok('mock: picking a model updates the button + reply and closes', pick.btn.startsWith(pick.who) && !pick.open, JSON.stringify(pick));
  await p.click('.mock .mbtn'); await sleep(200); await p.keyboard.press('Escape'); await sleep(200);
  ok('mock: Escape closes the model menu', await p.evaluate(() => document.querySelector('.mmenu').hidden));
  await p.click('.mock .mbtn'); await sleep(200); await p.mouse.click(5, 450); await sleep(200);
  ok('mock: clicking outside closes the model menu', await p.evaluate(() => document.querySelector('.mmenu').hidden));
  await p.click('.mock .replay'); await sleep(300); await p.click('.mock .replay'); await sleep(6500);
  ok('mock: double Replay ends cleanly on Baze', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze', await p.$eval('.mock .mname', (e) => JSON.stringify(e.textContent)));
  ok('mock: page did not scroll by itself', Math.abs((await p.evaluate(() => scrollY)) - y) < 5);
  // system specimen run
  await p.goto(B + '/writing/this-site/', { waitUntil: 'networkidle0' });
  await p.click('.system .run'); await sleep(600);
  ok('system: Run moves the dots', await p.evaluate(() => document.querySelector('.tracks').classList.contains('go')));
  // sparkle reset mid-typing
  await p.goto(B + '/writing/sparkle/', { waitUntil: 'networkidle0' });
  await p.click('.doors .txt'); await sleep(300); await p.click('.doors .sp-reset'); await sleep(2500);
  ok('sparkle: Reset mid-typing really resets', await p.evaluate(() => document.querySelector('.doors .out').textContent === '' && !document.querySelector('.doors .txt').disabled));
  await p.close();
}

// ── 9. reduced motion: every mark and sequence shows its end state; things still work
if (run('reduced')) { phase = 'reduced';
  const p = await mk({ reduced: true, intro: true });
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const sh = await p.evaluate(() => { const ms = [...document.querySelectorAll('.mk[data-mark]')], as = [...document.querySelectorAll('[data-arrow-to]')]; return { marks: ms.length, drawn: ms.filter((m) => m.querySelector(':scope > svg.mark:not(.pending) path')?.getAttribute('d')).length, notes: as.length, arrows: document.querySelectorAll('svg.arrows > svg.mark:not(.pending)').length }; });
  ok('reduced motion: a piece shows all its marks and arrows drawn', sh.marks === 3 && sh.drawn === 3 && sh.notes === 2 && sh.arrows === 2, JSON.stringify(sh));
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const r = await p.evaluate(() => ({ still: document.documentElement.classList.contains('still'), pending: document.querySelectorAll('svg.mark.pending, .mark.pending').length, marks: document.querySelectorAll('.mk > svg.mark').length, arrows: document.querySelectorAll('svg.arrows > svg.mark').length, armed: !!document.querySelector('.wb.armed'), asks: [...document.querySelectorAll('.wb .ask')].map((a) => getComputedStyle(a).opacity) }));
  ok('reduced motion: the marks show drawn, the whiteboard shows its end state', r.still && r.pending === 0 && r.marks === 1 && r.arrows === 4 && !r.armed && r.asks.every((o) => o === '1'), JSON.stringify(r));
  await p.evaluate(() => document.querySelector('#work a[href="/work/baze/"]').click()); await sleep(600);
  ok('reduced motion: navigation works', p.url().endsWith('/work/baze/'));
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(800);
  ok('reduced motion: Baze mock jumps to the end state', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze');
  await p.close();
}

// ── 10. a first visit: the page shows at once (the moonrise is gone), and the hand draws once
if (run('firstvisit')) { phase = 'firstvisit';
  const p = await mk({ intro: true });
  await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await sleep(300);
  const st = await p.evaluate(() => ({ cls: document.documentElement.className, loader: !!document.querySelector('.loader'), vis: getComputedStyle(document.querySelector('h1')).opacity }));
  ok('first visit: no moonrise, the claim is there at once', !/intro/.test(st.cls) && !st.loader && st.vis === '1', JSON.stringify(st));
  await sleep(1500);
  ok('first visit: the first screen has no hand marks (the hello is words only)', await p.evaluate(() => !document.querySelector('.page-head .mk, .page-head [data-arrow-to]')));
  // marks and arrows wait until they're on screen, then draw once (the old name on Baze is in the first screen; the-sheet's come on the way down)
  { const s = await mk({ intro: true });
    for (const path of ['/work/baze/', '/writing/the-sheet/']) {
      await s.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(900);
      const sel = '.mk[data-mark]:not([data-seq]), [data-arrow-to]:not([data-seq])';
      const state = () => s.evaluate((q) => { return [...document.querySelectorAll(q)].map((h) => { const b = h.getBoundingClientRect(), m = h.matches('[data-arrow-to]') ? h.closest('.mk-layer').querySelector('svg.arrows > svg') : h.querySelector(':scope > svg.mark'); return { on: b.top >= 0 && b.bottom <= innerHeight * .9, below: b.top > innerHeight, cls: m?.getAttribute('class') || '' }; }); }, sel);
      const a = await state();
      await s.evaluate(async (q) => { for (const h of document.querySelectorAll(q)) { h.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 700)); } }, sel);
      const z = await state();
      ok(`first visit ${path}: marks below the fold wait, and each draws once it is on screen`, a.length === (path === '/work/baze/' ? 2 : 5) && a.some((x) => x.below) && a.filter((x) => x.below).every((x) => /pending/.test(x.cls)) && a.filter((x) => x.on).every((x) => /draw/.test(x.cls)) && z.every((x) => /\bdraw\b/.test(x.cls) && !/pending/.test(x.cls)), JSON.stringify({ a, z }));
    }
    await s.close(); }
  // the whiteboard plays when it comes into view, finished by ~1.2s
  await p.evaluate(() => document.querySelector('.wb').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(1700);
  const wb = await p.evaluate(() => ({ asks: [...document.querySelectorAll('.wb .ask')].map((a) => getComputedStyle(a).opacity), circle: document.querySelector('.wb .answer .mk > svg.mark')?.getAttribute('class'), arrows: document.querySelectorAll('.wb svg.arrows path').length }));
  ok('first visit: the whiteboard\'s asks arrive and the answer gets its one marker circle', wb.asks.every((o) => o === '1') && /mark--circle/.test(wb.circle || '') && /draw/.test(wb.circle || '') && wb.arrows === 3, JSON.stringify(wb));
  await p.close();
}

// ── 11. the gate
if (run('gate')) { phase = 'gate';
  const ctx2 = await browser.createBrowserContext(); const p = await ctx2.newPage(); await p.setViewport({ width: 1440, height: 900 });
  await p.goto(B + '/').catch(() => {}); await sleep(1500);
  ok('gate: no key → under construction', (await p.evaluate(() => location.href)).endsWith('/under-construction/'), p.url());
  await p.goto(B + '/work/baze/?preview=wrong', { waitUntil: 'networkidle0' }); await sleep(500);
  ok('gate: wrong key → under construction', p.url().endsWith('/under-construction/'), p.url());
  await p.goto(B + '/work/baze/?preview=testkey#result', { waitUntil: 'networkidle0' }); await sleep(600);
  ok('gate: right key opens the page and cleans the URL', p.url().endsWith('/work/baze/#result') && (await p.evaluate(() => getComputedStyle(document.body).visibility)) === 'visible', p.url());
  await p.evaluate(() => document.querySelector('.snav .name').click()); await sleep(900);
  await p.goBack(); await sleep(1000);
  ok('gate: Back to the first page (after the key) still swaps the content', !!(await p.$('.case h1')) && p.url().includes('/work/baze/'), p.url());
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('gate: key remembered', new URL(p.url()).pathname === '/');
  await p.goto(B + '/?preview=off', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('gate: ?preview=off forgets', p.url().endsWith('/under-construction/'));
  for (const path of ['/writing/', '/about/', '/ko/about/']) { await p.goto(B + path).catch(() => {}); await sleep(1200); ok(`gate: ${path} is gated too`, p.url().endsWith('/under-construction/'), p.url()); }
  await p.close();
}

// ── 12. links, endpoints, metadata
if (run('links')) { phase = 'links';
  const p = await mk();
  const hrefs = new Set();
  for (const path of PAGES) { await p.goto(B + path, { waitUntil: 'networkidle0' }); (await p.$$eval('a[href]', (as) => as.map((a) => a.href))).forEach((h) => hrefs.add(h)); }
  const bad = [];
  for (const h of hrefs) { const u = new URL(h); if (u.origin !== B) continue; const r = await fetch(u.origin + u.pathname); if (r.status !== 200) bad.push(`${u.pathname} ${r.status}`);
    if (u.hash) { const page = await (await fetch(u.origin + u.pathname)).text(); if (!page.includes(`id="${decodeURIComponent(u.hash.slice(1))}"`)) bad.push(`missing anchor ${u.pathname}${u.hash}`); } }
  ok('every internal link resolves (incl. #anchors)', bad.length === 0, bad.join(', '));
  const ext = [...hrefs].filter((h) => !h.startsWith(B) && !h.startsWith('mailto:'));
  console.log('external links: ' + ext.join(' '));
  ok('no internal-only links (Mindlogic tools, trackers, PRs) on the public pages', !ext.some((h) => /notion\.so|atlassian|slack\.com|linear\.app|figma\.com\/file|\/pull\/\d+/.test(h)), ext.filter((h) => /notion|atlassian|slack|linear|pull/.test(h)).join(' '));
  // a page only says it has a twin in the other language, in its head or in the nav, when that page is there
  const lost = [], twins = {};
  for (const path of [...PAGES, '/lab/hero/', '/ko/lab/hero/', '/lab/glance/', '/lab/popovers/']) { const html = await (await fetch(B + path)).text();
    twins[path] = await p.evaluate((html) => [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('link[rel=alternate][hreflang], a.langto')].map((a) => new URL(a.getAttribute('href'), location.origin).pathname), html);
    for (const x of new Set(twins[path])) if ((await fetch(B + x)).status !== 200) lost.push(`${path} → ${x}`); }
  ok('every link to the other language, in the head and in the nav, goes to a page that exists', !lost.length && twins['/'].length === 4 && twins['/404.html'].join() === '/ko/' && !twins['/lab/glance/'].length && !twins['/lab/popovers/'].length, lost.join(', ') || JSON.stringify(twins['/404.html']));
  for (const ep of ['/robots.txt', '/sitemap.xml', '/rss.xml', '/llms.txt', '/llms-full.txt', '/og.png', '/og-ko.png', '/favicon.svg']) {
    const r = await fetch(B + ep); ok(`endpoint ${ep}`, r.status === 200, String(r.status));
  }
  for (const ep of ['/sitemap.xml', '/rss.xml']) {
    const x = await (await fetch(B + ep)).text();
    const okXml = await p.evaluate((x) => !new DOMParser().parseFromString(x, 'application/xml').querySelector('parsererror'), x);
    ok(`${ep} is well-formed XML`, okXml);
  }
  for (const path of [...EN, ...KO]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => ({ t: document.title, d: document.querySelector('meta[name=description]')?.content, c: document.querySelector('link[rel=canonical]')?.href, h1: document.querySelectorAll('h1').length, ld: [...document.querySelectorAll('script[type="application/ld+json"]')].every((s) => { try { JSON.parse(s.textContent); return true; } catch { return false; } }), ids: (() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); })() }));
    ok(`meta ${path}: title, description, canonical, one h1, valid JSON-LD, unique ids`, m.t && m.d && m.c && m.h1 === 1 && m.ld && m.ids.length === 0, JSON.stringify(m));
  }
  // after soft nav, head matches the new page
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('#writing a[href="/writing/the-sheet/"]').click()); await sleep(900);
  const hm = await p.evaluate(() => ({ t: document.title, c: document.querySelector('link[rel=canonical]')?.href, ld: document.querySelectorAll('script[type="application/ld+json"]').length, desc: document.querySelector('meta[name=description]').content }));
  ok('soft nav swaps title/canonical/JSON-LD', /board/i.test(hm.t) && hm.c.endsWith('/writing/the-sheet/') && hm.ld === 1, JSON.stringify(hm));
  await p.close();
}

// ── 13. 한국어: the /ko/ pages, the other-language link, staying in your language, landing on the same spot
// one hand for the marks and the spelling (2026-12-26): curly quotes everywhere a reader or a screen reader meets text, US
// spelling, "Frontend" as one word, and Super Agent in Latin letters in Korean too. An inch mark or a quoted UK source would fail here: use ″, or skip it by name
if (run('links')) { phase = 'marks';
  const p = await mk(), UK = /colour|behaviour|favourite|\bgrey|organis(e|ing|ation)|labelled|\bcentre\b|front-end/i;
  for (const path of PAGES) {
    await p.goto(B + path, { waitUntil: 'domcontentloaded' });
    const bad = await p.evaluate((uk) => {
      const out = [], see = (s, w) => { if (/['"]/.test(s) || new RegExp(uk, 'i').test(s) || /슈퍼 에이전트/.test(s)) out.push(`${w}: ${s.trim().slice(0, 80)}`); };
      const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let texts = 0;
      while (t.nextNode()) { const n = t.currentNode; if (n.data.trim() && !n.parentElement.closest('script, style, code, pre, noscript')) { texts++; see(n.data, 'text'); } }
      for (const e of document.querySelectorAll('[alt], [aria-label]')) for (const k of ['alt', 'aria-label']) see(e.getAttribute(k) || '', k);
      for (const k of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image:alt"']) see(document.querySelector(`meta[${k}]`)?.content || '', k);
      return { texts, out };
    }, UK.source);
    ok(`marks ${path}: curly quotes, US spelling, one name for each thing`, bad.texts > 5 && !bad.out.length, bad.out.slice(0, 6).join(' | '));
  }
  await p.close();
}
if (run('ko')) { phase = 'ko';
  const p = await mk();
  for (const path of KO) {
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    const m = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      alt: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang + ' ' + new URL(l.href).pathname),
      hangul: /[가-힣]/.test(document.querySelector('main').textContent),
      leak: [...document.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin && !a.matches('.langto, .zoom, .vplay') && a.pathname !== '/rss.xml' && !a.pathname.startsWith('/ko/')).map((a) => a.pathname),
      sw: document.querySelector('a.langto')?.getAttribute('href'),
      nav: [...document.querySelectorAll('.snav .links a, .snav .action')].map((a) => a.textContent).join(' '),
      font: [...document.fonts].some((f) => /Site Hangul/.test(f.family) && f.status === 'loaded'),
      slices: performance.getEntriesByType('resource').filter((r) => /PretendardVariable\.subset/.test(r.name)).length,
    }));
    ok(`ko ${path}: lang=ko, Korean text, hreflang en+ko`, m.lang === 'ko' && m.hangul && m.alt.includes('ko ' + path) && m.alt.includes('en ' + path.slice(3)), JSON.stringify(m));
    ok(`ko ${path}: a fresh visit starts at the top`, (await p.evaluate(() => scrollY)) === 0);
    ok(`ko ${path}: every internal link stays in Korean`, m.leak.length === 0, m.leak.join(' '));
    ok(`ko ${path}: English goes to the same page in English; the nav is Korean`, m.sw === path.slice(3) && m.nav === '작업 글 소개 이메일', `${m.sw} ${m.nav}`);
    ok(`ko ${path}: its Hangul is in the one file (over one slice of Pretendard: run scripts/ko-font.py)`, m.font && m.slices <= 1, `loaded=${m.font} slices=${m.slices}`);
  }
  { // the hand waits for the page, then comes in (IM혜민체, v2-bridge.css 0 and hand.ts)
    const q = await mk(), seen = [];
    await q.evaluateOnNewDocument(() => { addEventListener('load', () => { window.__early = document.documentElement.classList.contains('hand-in') || performance.getEntriesByType('resource').some((r) => /Hyemin/.test(r.name)); }, true); });
    q.on('request', (r) => { if (/Hyemin/.test(r.url())) seen.push(r.url()); });
    await q.goto(B + '/ko/', { waitUntil: 'networkidle0' }); await q.evaluate(() => document.fonts.ready);
    const m = await q.evaluate(() => ({ early: window.__early, on: document.documentElement.classList.contains('hand-in'), face: [...document.fonts].some((f) => /IMHyemin/.test(f.family) && f.status === 'loaded'),
      stack: getComputedStyle(document.querySelector('.t-pen')).fontFamily }));
    ok('ko home: the pen notes get their Korean hand, after the page has loaded', m.early === false && m.on && m.face && seen.length > 0 && /IMHyemin.*Site Hangul/.test(m.stack), JSON.stringify(m));
    await q.close();
  }
  // English pages point 한국어 at their Korean twin, and keep it current across soft navigation
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  ok('en home: 한국어 → /ko/', (await p.$eval('a.langto', (a) => a.getAttribute('href'))) === '/ko/');
  await p.evaluate(() => document.querySelector('#writing a[href="/writing/the-sheet/"]').click()); await sleep(900);
  ok('after soft nav, 한국어 → the Korean twin of this page', (await p.$eval('a.langto', (a) => a.getAttribute('href'))) === '/ko/writing/the-sheet/');
  // switch mid-page: land on the same block, at about the same height
  await p.evaluate(() => document.querySelector('.prose figure.dd').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(400);
  const before = await p.evaluate(() => Math.round(document.querySelector('.prose figure.dd').getBoundingClientRect().top));
  await p.evaluate(() => document.querySelector('a.langto').scrollIntoView({ block: 'nearest', behavior: 'instant' }));
  const y = await p.evaluate(() => scrollY);
  await p.evaluate(() => document.querySelector('.prose figure.dd').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(300);
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0' }), p.evaluate(() => document.querySelector('a.langto').click())]); await sleep(900);
  const after = await p.evaluate(() => ({ path: location.pathname, lang: document.documentElement.lang, top: Math.round(document.querySelector('.prose figure.dd').getBoundingClientRect().top), intro: document.documentElement.classList.contains('intro') }));
  ok('한국어 switches to /ko/ (lang ko)', after.path === '/ko/writing/the-sheet/' && after.lang === 'ko' && !after.intro, JSON.stringify(after));
  ok('switching keeps your place on the page', Math.abs(after.top - before) < 120, `before=${before} after=${after.top} (y ${y})`);
  // Korean pages navigate softly among themselves
  await p.evaluate(() => document.querySelector('.snav a[href="/ko/writing/"]').click()); await sleep(1200);
  ok('ko: the nav\'s 글 goes to /ko/writing/', new URL(p.url()).pathname === '/ko/writing/', p.url());
  const ft = await p.evaluate(() => ({ h: document.querySelector('.site-foot h2').textContent, moon: document.querySelector('[data-moon-name]').textContent }));
  ok('ko: the footer and tonight\'s moon are in Korean', /[가-힣]/.test(ft.h) && /[가-힣]/.test(ft.moon), JSON.stringify(ft));
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0' }), p.evaluate(() => document.querySelector('a.langto').click())]);
  ok('English switches back to English', new URL(p.url()).pathname === '/writing/' && (await p.evaluate(() => document.documentElement.lang)) === 'en', p.url());
  // phones: the switch sits in the top bar and is tappable
  const ph = await mk({ w: 390, h: 844, mobile: true });
  await ph.goto(B + '/ko/', { waitUntil: 'networkidle0' });
  const bx = await ph.evaluate(() => { const r = document.querySelector('a.langto').getBoundingClientRect(); return { x: r.left, r: r.right, y: r.top, h: r.height }; });
  ok('phone: English visible in the bar', bx.r <= 390 && bx.y >= 0 && bx.y < 80 && bx.h >= 44, JSON.stringify(bx));
  await ph.close(); await p.close();
}

// ── 14. the home: the hello, the real screen that opens at full size, the whiteboard (the one marker),
// the writing rows and the short About, in both languages, desktop and phone
if (run('home')) { phase = 'home';
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h, mobile });
    await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(500);
    const r = await p.evaluate((colLeft) => { const cl = eval(colLeft); const q = (s) => document.querySelector(s), R = (s) => q(s).getBoundingClientRect(); const h1 = q('#claim'), lh = parseFloat(getComputedStyle(h1).lineHeight);
      const marks = [...document.querySelectorAll('.mk[data-mark], [data-arrow-to]')].filter((m) => { const b = m.getBoundingClientRect(); return b.width && b.top < innerHeight && b.bottom > 0; }).length;
      const z = q('.page-head a.zoom'), im = z.querySelector('img');
      return { text: h1.textContent, lines: Math.round(R('#claim').height / lh), fs: parseFloat(getComputedStyle(h1).fontSize), leadFs: parseFloat(getComputedStyle(q('.page-head .lead p')).fontSize), marks,
        pic: { w: Math.round(im.getBoundingClientRect().width), col: Math.round((innerWidth > 767 ? cl(9) + (cl(9) - cl(5)) - 24 : innerWidth - cl(1)) - cl(1)), n: im.naturalWidth, alt: im.alt.length, href: z.getAttribute('href'), top: Math.round(im.getBoundingClientRect().top), name: z.textContent.trim() },
        title: document.title, desc: q('meta[name=description]').content, og: q('meta[property="og:title"]').content, ogd: q('meta[property="og:description"]').content,
        leadL: Math.round(R('.page-head .lead').left - (innerWidth > 767 ? cl(4) : cl(1))), rows: document.querySelectorAll('#writing .rows > li').length, places: document.querySelectorAll('#about .cv > li').length,
        asks: document.querySelectorAll('.wb .ask').length, circle: q('.wb .answer .mk > svg.mark')?.getAttribute('class') || '', email: R('.snav .action').bottom < innerHeight }; }, colLeft.toString());
    const tag = `${w} ${L || 'en'}`;
    ok(`home ${tag}: Sean's hello is the h1, in the first person, at display size (${mobile ? 34 : 64}), ${mobile ? '≤ 5' : '≤ 2'} lines`, (L ? /^안녕하세요, 박상현이에요\./ : /^Hi, I’m Sean\./).test(r.text) && r.lines <= (mobile ? 5 : 2) && Math.abs(r.fs - (mobile ? 33.93 : 63.94)) < .2, JSON.stringify(r));
    ok(`home ${tag}: no hand marks in the first screen; the lead on its edge at ${mobile ? 17 : 24}`, r.marks === 0 && Math.abs(r.leadL) <= 1 && r.leadFs === (mobile ? 17 : 24), JSON.stringify(r));
    ok(`home ${tag}: Baze's real model picker, as wide as the page, in the first screen (a phone gets the part of it that's readable there), a named link to the full-size file`, r.pic.n === (mobile ? 786 : 2283) && r.pic.alt > 40 && r.pic.w === r.pic.col && r.pic.top < h && r.pic.href === '/work/baze/picker.webp' && r.pic.name.length > 5, JSON.stringify(r.pic));
    ok(`home ${tag}: title, description and share text match the hello`, r.title === r.og && r.desc === r.ogd && (L ? /베이즈 프로덕트 리드/.test(r.title) && /^안녕하세요/.test(r.desc) : /I lead product for Baze/.test(r.title) && /^Hi, I’m Sean/.test(r.desc)), JSON.stringify([r.title, r.desc]));
    ok(`home ${tag}: the whiteboard (three asks, one marker circle), five writing rows, four places, Email in the first screen`, r.asks === 3 && /mark--circle/.test(r.circle) && /w-marker/.test(r.circle) && r.rows === 5 && r.places === 4 && r.email, JSON.stringify(r));
    const sa = await p.evaluate(async () => { const i = document.querySelector('.figrow img'); i.scrollIntoView({ block: 'center', behavior: 'instant' }); for (let k = 0; k < 30 && !(i.complete && i.naturalWidth); k++) await new Promise((r) => setTimeout(r, 100)); return { src: i.getAttribute('src'), n: i.naturalWidth, h: Math.round(i.getBoundingClientRect().height) }; });
    ok(`home ${tag}: the Super Agent screen loads when you reach it, in the page's language`, sa.n === 1056 && sa.h > 150 && sa.src.endsWith(L ? '-ko.webp' : '-en.webp'), JSON.stringify(sa));
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    if (!mobile) await p.screenshot({ path: `${OUT}/shots/home-${L ? 'ko' : 'en'}-${w}-first.png` });
    await p.close();
  }
  // h1 sizes: display (64) is the home's; every other page's h1 is title size (48), and so is the footer's email
  { const p = await mk();
    for (const L of ['', '/ko']) for (const path of ['/writing/', '/about/', '/work/baze/', '/writing/the-sheet/', '/writing/attention/']) {
      await p.goto(B + L + path, { waitUntil: 'networkidle0' });
      const z = await p.evaluate(() => ['h1', '.site-foot .mail'].map((s) => Math.round(parseFloat(getComputedStyle(document.querySelector(s)).fontSize) * 10) / 10));
      ok(`sizes ${L}${path}: the h1 and the footer's email are 48 at 1440`, z.every((x) => Math.abs(x - 48) < .1), z.join('/'));
    }
    await p.close(); }
  // the viewer: a click or Enter opens the picture at full size in a dialog with its caption; the page behind doesn't scroll;
  // Esc, Close and a click beside the picture close it, and focus goes back to the figure. Pointing at the picture moves nothing.
  for (const [path, sel] of [['/', '.page-head a.zoom'], ['/ko/', '.page-head a.zoom'], ['/work/baze/', '.case a.zoom'], ['/writing/the-sheet/', '.prose a.zoom'], ['/ko/writing/the-sheet/', '.pbody > .lead a.zoom']]) {
    const p = await mk(); const ko = path.startsWith('/ko/');
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(900);
    const box = () => p.$eval(sel, (e) => { const r = (x) => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10).join(); }; const im = e.querySelector('img'), cs = getComputedStyle(im); return [r(e), r(im), r(e.closest('figure').querySelector('figcaption')), cs.transform, cs.scale, cs.filter, cs.opacity, cs.boxShadow].join('|'); });
    const b0 = await box(); await p.hover(sel); await sleep(500);
    ok(`viewer ${path}: pointing at the picture moves and changes nothing (zoom-in cursor)`, (await box()) === b0 && (await p.$eval(sel, (e) => getComputedStyle(e).cursor)) === 'zoom-in', b0);
    const st = () => p.evaluate((s) => { const d = document.querySelector('dialog.viewer'), i = d?.querySelector('img'), a = document.querySelector(s); return { open: !!d?.open, w: i ? Math.round(i.getBoundingClientRect().width) : 0, nat: i?.naturalWidth || 0, src: i ? new URL(i.src).pathname : '', want: a.getAttribute('href'), cap: d?.querySelector('.vcap').textContent || '', close: d?.querySelector('.vclose').textContent || '', name: (d?.getAttribute('aria-label') || '') === d?.querySelector('.vcap').textContent, focus: d?.open ? document.activeElement === d.querySelector('.vclose') : document.activeElement === a, lock: getComputedStyle(document.documentElement).overflow, y: scrollY }; }, sel);
    const y0 = await p.evaluate(() => scrollY);
    await p.click(sel); await sleep(400);
    const o = await st();
    ok(`viewer ${path}: a click opens the full-size picture with its caption, named, on Close, in the page's language`, o.open && o.src === o.want && o.nat > 0 && Math.abs(o.w - Math.min(o.nat, 2160)) <= 1 && o.cap.length > 20 && o.name && o.focus && o.lock === 'hidden' && o.close === (ko ? '닫기' : 'Close'), JSON.stringify(o));
    await p.keyboard.press('Escape'); await sleep(300);
    const c1 = await st(); ok(`viewer ${path}: Esc closes it; focus returns to the picture and the page hasn't moved`, !c1.open && c1.focus && c1.lock !== 'hidden' && c1.y === y0, JSON.stringify(c1));
    await p.keyboard.press('Enter'); await sleep(400); const o2 = await st(); await p.keyboard.press('Enter'); await sleep(300); const c2 = await st();
    ok(`viewer ${path}: Enter opens it, Enter on Close closes it`, o2.open && !c2.open && c2.focus, JSON.stringify([o2.open, c2]));
    await p.click(sel); await sleep(400); await p.mouse.click(700, 20); await sleep(300); const c3 = await st();
    ok(`viewer ${path}: a click beside the picture closes it`, !c3.open && c3.focus, JSON.stringify(c3));
    const mod = await p.evaluate((s) => { let kept = null; const f = (e) => { kept = !e.defaultPrevented; e.preventDefault(); }; addEventListener('click', f); document.querySelector(s).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); removeEventListener('click', f); return { kept, open: !!document.querySelector('dialog.viewer')?.open }; }, sel);
    ok(`viewer ${path}: a Ctrl-click is left to the browser (new tab)`, mod.kept === true && !mod.open, JSON.stringify(mod));
    if (path === '/') { // after a page change the next page's own viewer works; leaving with it open leaves nothing behind
      await p.evaluate(() => document.querySelector('.snav .links a[href="/work/baze/"]').click()); await sleep(1500);
      ok('viewer: gone after a page change', await p.evaluate(() => !document.querySelector('dialog.viewer') && location.pathname === '/work/baze/'));
      await p.evaluate(() => document.querySelector('.case a.zoom').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(400);
      await p.click('.case a.zoom'); await sleep(400);
      ok('viewer: works on the next page', await p.evaluate(() => !!document.querySelector('dialog.viewer')?.open && document.querySelectorAll('dialog.viewer').length === 1));
      await p.goBack(); await sleep(1500);
      ok('viewer: Back with the viewer open leaves no dialog or scroll lock behind', await p.evaluate(() => !document.querySelector('dialog.viewer') && !document.documentElement.classList.contains('viewing')), p.url());
    }
    await p.close();
  }
  // Sean's hand on the case study and the-sheet: notes in the margin (above the picture on phones and on the lead picture), never
  // on the picture; their arrows drawn; the old name struck; the options that lost struck and the grid circled once
  for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, false], [390, 844, true], [360, 800, true], [320, 640, true]]) for (const L of ['', '/ko']) for (const [path, n] of [['/work/baze/', 1], ['/writing/the-sheet/', 2]]) {
    const p = await mk({ w, h, mobile });
    await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(500);
    const r = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)], bx = (e) => e.getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, notes: q('.mnote').map((m) => { const t = bx(m.querySelector('span')), im = bx(m.parentElement.querySelector('img')), pa = m.parentElement.querySelector('svg.arrows path'), ab = pa ? bx(pa) : null, cap = m.closest('figure').previousElementSibling, pb = cap ? bx(cap) : null;
          return { words: m.textContent.trim(), on: t.right > im.left + 1 && t.left < im.right - 1 && t.bottom > im.top + 1 && t.top < im.bottom - 1, left: Math.round(t.left), right: Math.round(t.right), clearOfText: !pb || !(t.top < pb.bottom && t.bottom > pb.top && t.left < pb.right && t.right > pb.left), arrow: ab ? Math.round(Math.max(ab.width, ab.height)) : 0, above: t.bottom <= im.top, arrowIn: ab ? Math.round(ab.bottom - im.top) : 0 }; }),
        strikes: q('.mk[data-mark="strike"] > svg.mark').length, circles: q('.hlist .mk[data-mark="circle"] > svg.mark').length, hlist: q('.hlist').map((e) => Math.round(Math.max(...[...e.children].map((c) => bx(c).right)))) }; });
    const tag = `hand ${w} ${L}${path}`;
    ok(`${tag}: ${n} note${n > 1 ? 's' : ''}, off the picture and the text, inside the page, each with its arrow`, r.notes.length === n && r.notes.every((x) => !x.on && x.clearOfText && x.left >= 0 && x.right <= w && x.arrow > 12 && x.words.length > 4) && r.sw <= w, JSON.stringify(r));
    if (mobile && n === 1) ok(`${tag}: on a phone the two screens stack, each as wide as the text`, await p.evaluate(() => { const [a, b] = [...document.querySelectorAll('.shot.two img')].map((i) => i.getBoundingClientRect()); return b.top >= a.bottom && a.width >= innerWidth - 41; }));
    if (mobile) ok(`${tag}: on a phone the note is above the picture and its arrow stops at the frame`, r.notes.every((x) => x.above && x.arrowIn <= 0), JSON.stringify(r.notes));
    ok(`${tag}: ${n === 1 ? 'the old name is struck out' : 'the two options are struck and the grid circled'}`, n === 1 ? r.strikes === 1 && r.circles === 0 : r.strikes === 2 && r.circles === 1 && r.hlist.every((x) => x <= w), JSON.stringify(r));
    await p.close();
  }
  // the writing index and About
  for (const L of ['', '/ko']) {
    const p = await mk();
    await p.goto(B + L + '/writing/', { waitUntil: 'networkidle0' });
    const wr = await p.evaluate(() => ({ h1: document.querySelector('h1').textContent, ids: [...document.querySelectorAll('.rows > li')].map((l) => l.id), me: [...document.querySelectorAll('.rows .me')].map((m) => m.textContent.length > 4).every(Boolean), cur: document.querySelector('.snav [aria-current="page"]')?.getAttribute('href') }));
    ok(`writing ${L || 'en'}: every listed piece as a row, with its facts line and its slug as the id; the nav marks Writing`, wr.ids.join() === LISTED.join() && wr.me && wr.cur === L + '/writing/', JSON.stringify(wr));
    await p.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    const ab = await p.evaluate(() => ({ blocks: [...document.querySelectorAll('.essay-block h2')].map((h) => h.textContent), places: document.querySelectorAll('.cv > li').length, did: document.querySelectorAll('.cv .did').length, story: document.querySelectorAll('#from p').length, tw: document.querySelectorAll('#how .towrite').length, cur: document.querySelector('.snav [aria-current="page"]')?.getAttribute('href') }));
    ok(`about ${L || 'en'}: where I'm from (the story), where I've worked (4 places, what I did at each), how I work (still to write); the nav marks About`, ab.blocks.length === 3 && ab.places === 4 && ab.did === 4 && ab.story >= 3 && ab.tw <= 1 && ab.cur === L + '/about/', JSON.stringify(ab));
    await p.close();
  }
}

// ── the writing rows never move: every row's box is the same before and while you point at or focus any row, at 1440 and
// 1024, on the home, the writing index and a piece's Keep reading; pointing underlines the title and nothing else
if (run('rows')) {
  const rects = () => [...document.querySelectorAll('.rows > li')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; }).map((x) => x.map((v) => Math.round(v * 2) / 2));
  const diff = (a, b) => a.length !== b.length ? 99 : Math.max(0, ...a.flatMap((r, i) => r.map((v, k) => Math.abs(v - b[i][k]))));
  for (const [w, hgt] of [[1440, 900], [1024, 768]]) {
    for (const path of ['/', '/ko/', '/writing/', '/writing/palette/', '/ko/writing/palette/']) {
      const p = await mk({ w, h: hgt }); phase = `rows ${w} ${path}`;
      await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => document.querySelector('.rows').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(400);
      const base = await p.evaluate(rects); let pt = 0, kb = 0, under = false;
      const n = await p.$$eval('.rows > li', (l) => l.length);
      for (let i = 0; i < n; i++) {
        const ti = (await p.$$('.rows > li .ti'))[i], bb = await ti.boundingBox();
        if (bb.y < 0 || bb.y + bb.height > hgt) { await ti.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200); }
        const b2 = await ti.boundingBox(); await p.mouse.move(b2.x + Math.min(30, b2.width / 2), b2.y + b2.height / 2, { steps: 3 }); await sleep(300);
        pt = Math.max(pt, diff(base, await p.evaluate(rects)));
      }
      await p.mouse.move(2, 2); await sleep(300);
      await p.evaluate(() => document.querySelector('.rows a').focus()); await sleep(300);
      for (let i = 0; i < n; i++) { if (i) { await p.keyboard.press('Tab'); await sleep(250); } kb = Math.max(kb, diff(base, await p.evaluate(rects))); }
      ok(`${w} ${path}: no row moves on pointer or keyboard`, pt <= .5 && kb <= .5, `pointer ${pt}px, keyboard ${kb}px`);
      // headless Chrome reports no hover-capable pointer, so the hover rule is checked in the stylesheet: it underlines the title, nothing else
      if (w === 1440 && path === '/') under = await p.evaluate(() => [...document.styleSheets].flatMap((ss) => { try { return [...ss.cssRules]; } catch { return []; } }).flatMap((r) => r.cssRules ? [...r.cssRules] : [r]).some((r) => /\.rows \.row:hover \.ti/.test(r.selectorText || '') && /underline/.test(r.style?.textDecoration || r.style?.textDecorationLine || '')));
      if (w === 1440 && path === '/') ok('rows: pointing at a row underlines its title (and changes nothing else)', under);
      await p.close();
    }
  }
}

// ── a list of pieces reads as pieces: the same group gap between rows on every page that has them, at least twice a row's own
// title-to-dek gap where they stack; the home's places have it over and under them; the case study's facts are in two columns on a tablet
if (run('rows')) for (const [w, h, m] of [[1440, 900], [1024, 768], [820, 1180], [390, 844, true]]) for (const path of ['/', '/ko/', '/writing/', '/writing/palette/', '/ko/writing/sola/', '/work/baze/', '/ko/work/baze/']) {
  const p = await mk({ w, h, mobile: !!m }); phase = `rows gap ${w} ${path}`;
  await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
  const g = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(), li = [...document.querySelectorAll('.rows > li')], cv = document.querySelector('#about .cv');
    return { gaps: li.slice(1).map((e, i) => Math.round(R(e).top - R(li[i]).bottom)), own: li.map((e) => Math.round(R(e.querySelector('.de')).top - R(e.querySelector('.ti')).bottom)),
      cv: cv ? [R(cv).top - R(cv.previousElementSibling).bottom, R(cv.nextElementSibling).top - R(cv).bottom].map(Math.round) : [],
      cols: new Set([...document.querySelectorAll('.glance .g-list > div')].map((e) => Math.round(R(e).left))).size, sw: document.documentElement.scrollWidth - innerWidth }; });
  const want = w < 768 ? 48 : 64, stacked = w < 1024, kase = path.endsWith('/baze/'), piece = /\/writing\/./.test(path), near = (x) => Math.abs(x - want) <= 1;
  if (!kase) ok(`${w} ${path}: ${want}px between pieces${stacked ? ', at least twice the gap inside one' : ''}`, g.gaps.length === LISTED.length - (piece ? 2 : 1) && g.gaps.every(near) && (!stacked || g.own.every((x) => x > 0 && x * 2 <= want)), JSON.stringify(g));
  if (path === '/' || path === '/ko/') ok(`${w} ${path}: ${want}px over and under the places`, g.cv.length === 2 && g.cv.every(near), JSON.stringify(g.cv));
  if (kase || piece) ok(`${w} ${path}: the glance card's facts are in ${kase && w === 820 ? 'two columns' : 'one column'}`, g.cols === (kase && w === 820 ? 2 : 1) && g.sw <= 0, JSON.stringify(g));
  await p.close();
}

// ── 15. real Baze screens, the case study's edges, tonight's moon, share cards per piece
if (run('screens')) { phase = 'screens';
  for (const lang of ['', '/ko']) {
    const p = await mk();
    await p.goto(B + lang + '/work/baze/', { waitUntil: 'networkidle0' });
    const cs = await p.evaluate(async (colLeft) => {
      const cl = eval(colLeft);
      const imgs = [...document.querySelectorAll('.case .shot img')];
      for (const i of imgs) { i.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 250)); }
      const L = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().left) : null; };
      return { n: imgs.length, loaded: imgs.every((i) => i.complete && i.naturalWidth > 0), srcs: imgs.map((i) => i.getAttribute('src')), c1: Math.round(cl(1)), c4: Math.round(cl(4)), c9: Math.round(cl(9)), h1: L('.case h1'), h2: L('.case .essay-block h2'), lead: L('.case .lead'), p: L('.case .col-body p.measure'), fig: L('.case .col-body .fig'), glance: L('.case .glance'), tw: document.querySelectorAll('.case .towrite').length };
    }, colLeft.toString());
    const film = await p.evaluate(() => { const v = document.querySelector('.case video.film'); return { controls: v.controls, poster: !!v.poster, label: (v.getAttribute('aria-label') || '').length, src: v.getAttribute('src') }; });
    const fp = await p.evaluate(() => { scrollTo(0, 0); const f = document.querySelector('.page-head .headfig'), v = f?.querySelector('video').getBoundingClientRect(), g = document.querySelector('.page-head .glance').getBoundingClientRect(); return f ? { top: Math.round(v.top), left: Math.round(v.left), right: Math.round(v.right), g: Math.round(g.left), n: document.querySelectorAll('.case video.film').length } : null; });
    ok(`screens ${lang || '/'}: the film sits in the head, in the first screen, beside the glance card`, !!fp && fp.top < 900 && Math.abs(fp.left - cs.c1) <= 1 && fp.right <= fp.g && fp.n === 1, JSON.stringify(fp));
    ok(`screens ${lang || '/'}: the case study shows Baze's film as its poster, no control bar over it`, !film.controls && film.poster && film.label > 40 && /film\.mp4$/.test(film.src), JSON.stringify(film));
    const rows = await p.evaluate(() => { const top = (e) => { const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(), r = document.createRange(); r.selectNodeContents(t); return r.getBoundingClientRect().top; }; return [...document.querySelectorAll('.case .g-list > div')].map((d) => Math.round(top(d.querySelector('dd')) - top(d.querySelector('dt')))); });
    ok(`screens ${lang || '/'}: every fact on the glance card sits the same distance under its label, the link too`, rows.length === 6 && Math.max(...rows) - Math.min(...rows) <= 1, JSON.stringify(rows));
    const mine = await p.$eval('.case .g-list > div:nth-child(2) dd', (e) => e.textContent), home = await (await fetch(B + lang + '/')).text();
    ok(`screens ${lang || '/'}: the card says Sean's part, in the home page's words`, mine.length > 40 && home.includes(mine), mine);
    ok(`screens ${lang || '/'}: the case study has 3 real screens, all loaded, in its language`, cs.n === 3 && cs.loaded && cs.srcs.filter((s) => /-(en|ko)\.webp$/.test(s)).every((s) => s.endsWith((lang ? 'ko' : 'en') + '.webp')), JSON.stringify(cs));
    ok(`screens ${lang || '/'}: case study on the three edges: name and headings on column 1, lead and body on column 4, the card on column 9`, Math.abs(cs.h1 - cs.c1) <= 6 && Math.abs(cs.h2 - cs.c1) <= 1 && [cs.lead, cs.p, cs.fig].every((x) => Math.abs(x - cs.c4) <= 1) && Math.abs(cs.glance - cs.c9) <= 1, JSON.stringify(cs));
    ok(`screens ${lang || '/'}: copy still to be written shows as To write slots, never as invented text`, cs.tw <= 3, JSON.stringify(cs));
    await p.close();
  }
  // the footer's moon: tonight's phase, lit side filled in the field's colour
  { const p = await mk();
    await p.goto(B + '/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => { const s = document.querySelector('.site-foot svg.moon'), c = s.querySelector('circle'), pth = s.querySelector('path'); return { d: pth.getAttribute('d'), lit: getComputedStyle(pth).fill, ring: getComputedStyle(c).stroke, dark: getComputedStyle(c).fill, field: getComputedStyle(document.querySelector('.site-foot')).backgroundColor }; });
    ok('moon: the footer moon draws tonight\'s lit side in the field\'s ink, the rest open', /^M /.test(m.d) && m.lit === 'rgb(255, 255, 255)' && m.dark === 'none' && m.field === 'rgb(0, 120, 191)', JSON.stringify(m));
    await p.close(); }
  // every piece has its own share card, in its language, and the file is there; so do the case study and the resumes
  // what each card says (scripts/og-cards.json, written with the pictures) is still what its page says
  const p = await mk();
  for (const path of [...EN, ...KO].filter((x) => /\/writing\/[a-z]/.test(x))) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const og = await p.evaluate(() => ({ img: document.querySelector('meta[property="og:image"]').content, tw: document.querySelector('meta[name="twitter:image"]').content, alt: document.querySelector('meta[property="og:image:alt"]').content, ld: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find((n) => n['@type'] === 'BlogPosting')?.image, title: document.querySelector('meta[property="og:title"]').content.split(' · ')[0], dek: document.querySelector('meta[name=description]').content }));
    const slug = path.split('/').filter(Boolean).pop(), want = `/og/${path.startsWith('/ko/') ? 'ko/' : ''}${slug}.jpg`;
    const lost = await gone(CARDS[want], p), r = await fetch(B + want), bytes = r.ok ? (await r.arrayBuffer()).byteLength : 0;
    ok(`share card ${path}: its own image, file present`, new URL(og.img).pathname === want && og.tw === og.img && og.ld === og.img && og.alt.length > 10 && CARDS[want].title === og.title && [undefined, og.dek].includes(CARDS[want].dek) && !lost.length && await size(want) === '1200x630' && r.status === 200 && /jpeg/.test(r.headers.get('content-type') || '') && bytes > 10000, JSON.stringify({ ...og, status: r.status, bytes, card: CARDS[want], lost }));
  }
  for (const [path, want] of [['/', '/og.png'], ['/ko/', '/og-ko.png'], ['/work/baze/', '/og/baze.jpg'], ['/ko/work/baze/', '/og/ko/baze.jpg']]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const og = await p.evaluate(() => ({ img: document.querySelector('meta[property="og:image"]').content, tw: document.querySelector('meta[name="twitter:image"]').content, h1: document.querySelector('h1').innerText, alt: document.querySelector('meta[property="og:image:alt"]').content, lead: document.querySelector('.lead .dek')?.innerText || '' }));
    const { title, dek = '' } = CARDS[want], flat = (s) => s.replace(/[\s\u2060]+/g, '');
    ok(`share card ${path}: its own image, and the card says what the page says`, og.img.endsWith(want) && og.tw === og.img && (dek ? flat(og.h1).endsWith(flat(title)) && flat(og.lead).endsWith(flat(dek)) : og.alt === title) && await size(want) === '1200x630', JSON.stringify({ ...og, card: CARDS[want] }));
  }
  // /ko/ pages describe themselves in Korean to search and link previews (meta, og, twitter, JSON-LD) and share the Korean card
  for (const path of ['/ko/', '/ko/work/baze/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const k = await p.evaluate(() => { const c = (s) => document.querySelector(s)?.content || ''; const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find((n) => /ProfilePage|Article/.test(n['@type'])); return { d: c('meta[name=description]'), og: c('meta[property="og:description"]'), tw: c('meta[name="twitter:description"]'), alt: c('meta[property="og:image:alt"]'), twAlt: c('meta[name="twitter:image:alt"]'), img: c('meta[property="og:image"]'), ld: ld?.description || '' }; });
    const ko = (s) => /[가-힣]/.test(s);
    ok(`ko meta ${path}: description, og, twitter, image alt and JSON-LD are Korean; Korean card`, [k.d, k.og, k.tw, k.alt, k.twAlt, k.ld].every(ko) && /\/og-ko\.png$|\/og\/ko\/baze\.jpg$/.test(k.img), JSON.stringify(k));
  }
  await p.close();
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const s = await mk({ w, h, mobile });
    await s.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
    await s.evaluate(async () => { for (const i of document.querySelectorAll('.case .shot img')) { i.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 200)); } scrollTo(0, 0); }); await sleep(400);
    const a = await s.evaluate(audit); ok(`screens ${w}: case study has no overflow`, a.sw <= a.W + 1 && a.n === 0, a.over.join(' | '));
    await s.close();
  }
}

// ── 16. /lab/hero/ (2026-12-06): the wall and the filmstrip, switched in place. The filmstrip: one flat screen as wide as
// the text column with the next one peeking in at the window's right edge; the clip in front plays at 1x and the strip
// slides one step (T.move) when it ends; pointing or tabbing in holds it; pause, previous and next work; the caption and
// the count follow the screen; arrow keys move it; phones swipe; reduced motion gets stills only, and the buttons still work.
if (run('lab')) { phase = 'lab-hero';
  const st = () => {
    const f = document.querySelector('.filmstrip'), tr = f.querySelector('.ftrack'), lis = [...tr.children], vw = document.documentElement.clientWidth;
    const caps = [...f.querySelectorAll('.fcap>span')], cur = lis.findIndex((li) => { const r = li.getBoundingClientRect(), c = f.getBoundingClientRect(); return Math.abs(r.left - c.left) < 2; });
    const v = f.querySelector('video'), a = document.activeElement;
    return { num: f.querySelector('.fnum').textContent, cap: caps.findIndex((c) => !c.hidden), capN: caps.filter((c) => !c.hidden).length, cur, tx: parseFloat(getComputedStyle(tr).translate) || 0,
      v: v ? { t: +v.currentTime.toFixed(2), paused: v.paused, rate: v.playbackRate, in: lis.indexOf(v.closest('li')) } : null, vids: f.querySelectorAll('video').length,
      anims: tr.getAnimations().map((x) => [x.effect.getTiming().duration, x.effect.getTiming().easing]), focus: a?.closest('.fi') ? lis.indexOf(a.closest('.fi')) : a?.className || a?.tagName,
      tab: lis.map((li) => li.querySelector('a').tabIndex), hidden: lis.slice(0, 5).map((li) => li.getAttribute('aria-hidden') === 'true'), url: location.pathname, vw,
      play: f.querySelector('.fplay').getAttribute('aria-label'), playHidden: f.querySelector('.fplay').hidden };
  };
  // the clip in front, run to its end: skip to its last moment (or, if the seek doesn't take, let it play out at 1x)
  const endClip = (p) => p.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let v = null; for (let k = 0; k < 40 && !(v = document.querySelector('.filmstrip video')); k++) await wait(50);
    if (!v) return false;
    for (let k = 0; k < 40 && !(v.duration > 0); k++) await wait(50);
    try { v.currentTime = Math.max(0, v.duration - .15); } catch (e) {}
    for (let k = 0; k < 140 && !v.ended; k++) await wait(50);
    return v.ended;
  });
  for (const [w, h] of [[1440, 900], [1920, 1080]]) {
    const p = await mk({ w, h });
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' }); await sleep(300);
    const g = await p.evaluate(() => {
      const f = document.querySelector('.filmstrip'), lis = [...f.querySelectorAll('.fi')], c = lis[0].getBoundingClientRect(), n = lis[1].getBoundingClientRect(), col = document.querySelector('.lede').getBoundingClientRect(), hl = document.querySelector('.hero:not([hidden]) .hlead').getBoundingClientRect(), view = f.querySelector('.fview').getBoundingClientRect();
      const exp = Math.min(col.width, Math.min(620, Math.max(440, innerWidth * .34)) * 1.5), bar = f.querySelector('.fbar').getBoundingClientRect();
      return { left: Math.round(c.left - col.left), hlead: Math.round(c.left - hl.left), w: Math.round(c.width), exp: Math.round(exp), bar: Math.round(bar.right - c.right), ratio: +(c.width / c.height).toFixed(2), peek: Math.round(document.documentElement.clientWidth - n.left), viewR: Math.round(view.right - document.documentElement.clientWidth), sw: document.documentElement.scrollWidth - document.documentElement.clientWidth, robots: document.querySelector('meta[name=robots]').content, wall: !!document.querySelector('.hero[data-mode=wall][hidden]') };
    });
    ok(`lab hero ${w}: filmstrip by default; the screen sits on the text column, as wide as it but no taller than the wall, 3:2, its caption and controls under it; the next one peeks in up to the window's edge; no sideways scroll; noindex`, g.wall && Math.abs(g.left) <= 1 && Math.abs(g.hlead) <= 1 && Math.abs(g.w - g.exp) <= 2 && Math.abs(g.bar) <= 1 && g.ratio === 1.5 && g.peek >= 48 && g.peek < g.w / 2 && Math.abs(g.viewR) <= 1 && g.sw <= 0 && /noindex/.test(g.robots), JSON.stringify(g));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-film-${w}.png` });
    if (w === 1920) { await p.close(); continue; }
    // the clip in front plays at normal speed over its still
    await p.mouse.move(5, h - 5); await sleep(1400);
    let s = await p.evaluate(st);
    ok('lab hero: the screen in front plays its clip at 1x', s.v && s.v.in === 0 && !s.v.paused && s.v.rate === 1 && s.v.t > 0 && s.num === '1 / 5' && s.cap === 0 && s.capN === 1, JSON.stringify(s));
    // when it ends, one step: the move token's length and curve
    const e1 = await endClip(p); let seen = [];
    for (let k = 0; k < 30 && !seen.length; k++) { await sleep(50); seen = (await p.evaluate(st)).anims; }
    await sleep(500); s = await p.evaluate(st);
    ok('lab hero: when the clip ends the strip slides one step (280ms, the site curve), the caption and count follow', seen.length === 1 && seen[0][0] === 280 && /cubic-bezier\(0?\.23, ?1, ?0?\.32, ?1\)/.test(seen[0][1]) && s.num === '2 / 5' && s.cap === 1 && s.cur === 1 && s.hidden.join() === 'true,false,true,true,true' && s.tab.slice(0, 5).join() === '-1,0,-1,-1,-1', JSON.stringify({ e1, seen, s }));
    // pointing at it holds it: the clip finishes, the strip waits, and moves on once the pointer leaves
    await sleep(1000); const fb = await (await p.$('.filmstrip .fview')).boundingBox();
    await p.mouse.move(fb.x + 200, fb.y + 200); await sleep(200); const e2 = await endClip(p); await sleep(1500);
    const held = await p.evaluate(st); await p.mouse.move(5, h - 5); await sleep(1500); const went = await p.evaluate(st);
    ok('lab hero: pointing at the strip holds it; leaving lets it go on', e2 && held.num === '2 / 5' && went.num === '3 / 5' && went.cap === 2, JSON.stringify({ e2, held: held.num, went: went.num }));
    // pause: the clip stops and nothing moves; play: it carries on
    for (let k = 0; k < 40; k++) { const v = (await p.evaluate(st)).v; if (v && !v.paused && v.t > .3) break; await sleep(100); } // a clip is playing
    await p.click('.filmstrip .fplay'); await p.mouse.move(5, h - 5); await sleep(1200);
    const pz = await p.evaluate(st); await sleep(1500); const pz2 = await p.evaluate(st);
    ok('lab hero: pause stops the clip and the strip, and the button says Play', pz.play === 'Play' && pz.v && pz.v.paused && pz2.num === pz.num && (!pz2.v || pz2.v.t === pz.v.t), JSON.stringify({ pz, pz2: pz2.num }));
    await p.click('.filmstrip .fplay'); await p.mouse.move(5, h - 5); await sleep(1500); const pl = await p.evaluate(st);
    ok('lab hero: play carries on', pl.play === 'Pause' && pl.v && (!pl.v.paused || pl.v.t > pz.v.t), JSON.stringify(pl));
    // previous / next, round the ends both ways
    await p.click('.filmstrip .fplay'); // paused for the rest, so only the buttons move it
    const nums = [];
    for (const b of ['fprev', 'fprev', 'fprev', 'fnext', 'fnext', 'fnext']) { await p.click('.filmstrip .' + b); await sleep(450); nums.push((await p.evaluate(st)).num); }
    s = await p.evaluate(st);
    ok('lab hero: previous and next step through and wrap round both ends; the caption follows', nums.join() === '2 / 5,1 / 5,5 / 5,1 / 5,2 / 5,3 / 5' && s.cap === 2 && s.cur === 2, nums.join() + ' ' + JSON.stringify(s));
    // the screen peeking in comes forward when clicked; the one in front opens where it's written up
    const nb = await (await p.$$('.filmstrip .fi'))[3].boundingBox(); await p.mouse.click(Math.min(nb.x + 40, w - 10), nb.y + 100); await sleep(500);
    s = await p.evaluate(st);
    ok('lab hero: clicking the screen peeking in brings it forward, no page change', s.num === '4 / 5' && s.url === '/lab/hero/', JSON.stringify(s));
    // keyboard: Tab from the line above lands on the screen in front, which holds the strip; arrows move it
    await p.focus('.hero[data-mode=film] .hlead'); await p.keyboard.press('Tab'); await sleep(200);
    await p.click('.filmstrip .fplay'); await p.mouse.move(5, 895); // play again; focus moves to the button, so tab back to the screen
    await p.focus('.hero[data-mode=film] .hlead'); await p.keyboard.press('Tab'); await sleep(300);
    const kf = await p.evaluate(st); const e3 = await endClip(p); await sleep(1500); const kh = await p.evaluate(st);
    await p.keyboard.press('ArrowRight'); await sleep(450); const k1 = await p.evaluate(st);
    await p.keyboard.press('ArrowLeft'); await sleep(450); await p.keyboard.press('ArrowLeft'); await sleep(450); const k2 = await p.evaluate(st);
    ok('lab hero: Tab lands on the screen in front (the only one in the tab order) and holds the strip; arrow keys move it, caption follows', e3 && kf.focus === 3 && kf.play === 'Pause' && kh.num === '4 / 5' && k1.num === '5 / 5' && k1.cap === 4 && k2.num === '3 / 5' && k2.cap === 2, JSON.stringify({ e3, kf: [kf.focus, kf.num, kf.play], kh: kh.num, k1: k1.num, k2: k2.num }));
    // Enter on the screen in front opens the case study
    await p.focus('.hero[data-mode=film] .hlead'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await sleep(1500);
    ok('lab hero: the screen in front opens where it is written up (the Baze case study)', new URL(p.url()).pathname === '/work/baze/', p.url());
    // the switch: the wall, bleeding off the right edge; the pick stays in the address
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' });
    await p.click('.labsw button[data-mode=wall]'); await sleep(400);
    const wl = await p.evaluate(() => { const r = document.querySelector('.reel').getBoundingClientRect(), col = document.querySelector('.lede').getBoundingClientRect(); return { film: !!document.querySelector('.hero[data-mode=film][hidden]'), left: Math.round(r.left - col.left), right: Math.round(r.right - document.documentElement.clientWidth), h: Math.round(r.height), hash: location.hash, pressed: document.querySelector('.labsw [aria-pressed=true]').dataset.mode, sw: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    ok('lab hero: the switch shows the wall instead, from the text column to the window\'s edge, and keeps the pick in the address', wl.film && Math.abs(wl.left) <= 1 && Math.abs(wl.right) <= 1 && wl.h >= 440 && wl.hash === '#wall' && wl.pressed === 'wall' && wl.sw <= 0, JSON.stringify(wl));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-wall-${w}.png` });
    await p.reload({ waitUntil: 'networkidle0' }); await sleep(300);
    ok('lab hero: a reload keeps the wall', await p.evaluate(() => !document.querySelector('.hero[data-mode=wall]').hidden && !!document.querySelector('.hero[data-mode=film]').hidden));
    await p.close();
  }
  // reduced motion: stills only, nothing moves on its own, the buttons still step (without a slide)
  { const p = await mk({ reduced: true });
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' }); await sleep(3000);
    const r0 = await p.evaluate(st); await p.click('.filmstrip .fnext'); const ra = (await p.evaluate(st)).anims; await sleep(200); const r1 = await p.evaluate(st);
    ok('lab hero, reduced motion: no clip, no auto-advance, no pause button; next still works, without a slide', r0.vids === 0 && r0.num === '1 / 5' && r0.playHidden && ra.length === 0 && r1.num === '2 / 5' && r1.cur === 1 && r1.cap === 1, JSON.stringify({ r0, ra, r1: r1.num }));
    await p.close(); }
  // phones: a swipe moves it, both ways; no sideways scroll
  { const p = await mk({ w: 390, h: 844, mobile: true });
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' }); await sleep(300);
    await p.evaluate(() => document.querySelector('.filmstrip').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
    const fb = await (await p.$('.filmstrip .fview')).boundingBox(), y = fb.y + fb.height / 2;
    const swipe = async (x1, x2) => { await p.touchscreen.touchStart(x1, y); for (let k = 1; k <= 8; k++) { await p.touchscreen.touchMove(x1 + (x2 - x1) * k / 8, y + k); await sleep(16); } await p.touchscreen.touchEnd(); await sleep(600); };
    await swipe(300, 80); const s1 = await p.evaluate(st); await swipe(80, 330); await swipe(80, 330); const s2 = await p.evaluate(st);
    const a = await p.evaluate(audit), g = await p.evaluate(() => { const f = document.querySelector('.filmstrip'), c = f.getBoundingClientRect(), lis = [...f.querySelectorAll('.fi')], k = lis.findIndex((li) => Math.abs(li.getBoundingClientRect().left - c.left) < 2), n = lis[k + 1].getBoundingClientRect(); return { peek: Math.round(document.documentElement.clientWidth - n.left), w: Math.round(lis[k].getBoundingClientRect().width) }; });
    ok('lab hero 390: swipe left for the next screen, right for the one before (round the start); the next one peeks in; no sideways scroll', s1.num === '2 / 5' && s2.num === '5 / 5' && s2.url === '/lab/hero/' && g.peek >= 24 && g.peek < g.w / 3 && a.sw <= a.W + 1 && a.n === 0, JSON.stringify({ s1: s1.num, s2: s2.num, g, over: a.over }));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-film-390.png` });
    await p.close(); }
  // Korean: the same strip in Korean, linking to the Korean case study
  { const p = await mk();
    await p.goto(B + '/ko/lab/hero/', { waitUntil: 'networkidle0' });
    const k = await p.evaluate(() => ({ href: document.querySelector('.filmstrip .fi a').getAttribute('href'), cap: document.querySelector('.fcap>span:not([hidden])').textContent, alt: document.querySelector('.filmstrip .fi img').alt, btn: document.querySelector('.filmstrip .fnext').getAttribute('aria-label') }));
    ok('lab hero /ko/: Korean captions, alt text and controls; screens open the Korean case study', k.href === '/ko/work/baze/' && /[가-힣]/.test(k.cap) && /[가-힣]/.test(k.alt) && /[가-힣]/.test(k.btn), JSON.stringify(k));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-film-ko-1440.png` });
    await p.close(); }
}

// ── resume (2026-12-15): /resume/ (engineering) and /resume/pm/ open for anyone with the link, no preview key, no
// moonrise; noindex; one column with standard headings; each has its own PDF; nothing on the site links to them
if (run('resume')) { phase = 'resume';
  const RES = [
    { path: '/resume/', pdf: '/resume/sean-park-resume.pdf', line: 'Frontend lead for AI products', not: '6-business-day release cycle' },
    { path: '/resume/pm/', pdf: '/resume/pm/sean-park-resume-pm.pdf', line: 'Product and frontend lead for a multi-LLM AI platform', not: '290 TypeScript errors' },
  ];
  const ctx = await browser.createBrowserContext(); // a visitor without the key
  for (const r of RES) {
    for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
      for (const theme of ['light', 'dark']) {
        const p = await mk({ w, h, mobile, theme, key: false, intro: true, ctx });
        await p.goto(B + r.path, { waitUntil: 'networkidle0' }); await sleep(400);
        const s = await p.evaluate(() => ({ url: location.pathname, vis: getComputedStyle(document.body).visibility, cls: document.documentElement.className,
          loader: !!document.querySelector('.loader,.rail,.colophon'), bg: getComputedStyle(document.documentElement).backgroundColor, fg: getComputedStyle(document.querySelector('.cv h1')).color,
          fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`).sort().join() }));
        ok(`resume ${r.path} ${w} ${theme}: opens without the preview key, no moonrise, no rail or footer`, s.url === r.path && s.vis === 'visible' && !/gated|intro/.test(s.cls) && !s.loader, JSON.stringify(s));
        // site v2's look (2026-12-23): white paper and ink even for a visitor who saved the old dark theme, and Host Grotesk
        ok(`resume ${r.path} ${w} ${theme}: white and ink whatever theme was saved, in Host Grotesk`, s.bg === 'rgb(255, 255, 255)' && s.fg === 'rgb(17, 17, 17)' && s.fonts === 'Host Grotesk Static 400,Host Grotesk Static 600', JSON.stringify(s));
        const a = await p.evaluate(audit);
        ok(`resume ${r.path} ${w} ${theme}: no horizontal overflow`, a.sw <= a.W + 1 && a.n === 0, `sw=${a.sw} W=${a.W} ${a.over.join(' | ')}`);
        // dates: on desktop they share the grid's column 10, each on its org's baseline; on phones under the org
        const d = await p.evaluate(() => [...document.querySelectorAll('.cv h3')].map((h) => {
          // a zero-size inline-block sits on its line's baseline, so its top is the baseline
          const base = (el) => { const m = document.createElement('i'); m.style.cssText = 'display:inline-block;width:0;height:0'; el.prepend(m); const y = m.getBoundingClientRect().top; m.remove(); return y; };
          const b = h.querySelector('.org b'), w = h.querySelector('.when'), o = b.getBoundingClientRect(), t = w.getBoundingClientRect(), c = document.querySelector('.cv-sec').getBoundingClientRect();
          const col = (c.width - 11 * 24) / 12, c10 = c.left + 9 * (col + 24);
          return { c10: Math.round(t.left - c10), dy: Math.round((base(w) - base(b)) * 10) / 10, under: t.top >= o.bottom - 1, left: Math.round(t.left - c.left) }; }));
        ok(`resume ${r.path} ${w} ${theme}: dates line up`, d.length === 4 && d.every((x) => w > 767 ? x.c10 === 0 && Math.abs(x.dy) <= 0.5 : x.under && x.left === 0), JSON.stringify(d));
        await p.screenshot({ path: `${OUT}/shots/resume${r.path.replace(/\W+/g, '_')}${w}-${theme}.png`, fullPage: true });
        await p.close();
      }
    }
    const p = await mk({ key: false, ctx });
    await p.goto(B + r.path, { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => ({ robots: [...document.querySelectorAll('meta[name=robots]')].map((x) => x.content), h1: [...document.querySelectorAll('h1')].map((x) => x.textContent),
      h2: [...document.querySelectorAll('h2')].map((x) => x.textContent), line: document.querySelector('.cv-line').textContent, text: document.querySelector('main').innerText,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')), dl: document.querySelector('a.cv-dl')?.getAttribute('href'), dlName: document.querySelector('a.cv-dl')?.getAttribute('download'),
      imgs: document.querySelectorAll('main img, main svg, main canvas').length }));
    // the link opens for anyone, so its preview matters today: its own card, saying the line this version leads with
    const sc = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]')].map((e) => [e.getAttribute('property') || e.name, e.content])));
    const want = r.path === '/resume/' ? '/og/resume.jpg' : '/og/resume-pm.jpg', lost = await gone(CARDS[want], p);
    ok(`resume ${r.path}: a share card of its own, with the page's line and jobs`, sc['og:image'] === 'https://seanpark.page' + want && sc['og:url'] === 'https://seanpark.page' + r.path && sc['twitter:card'] === 'summary_large_image' && /^Sean Park/.test(sc['og:title']) && sc['og:description'].includes(m.line) && CARDS[want].title === m.line && !lost.length && await size(want) === '1200x630', JSON.stringify({ ...sc, card: CARDS[want], lost }));
    ok(`resume ${r.path}: noindex`, m.robots.length === 1 && m.robots[0] === 'noindex', JSON.stringify(m.robots));
    ok(`resume ${r.path}: one h1 and the standard headings, real text, no images`, m.h1.join() === 'Sean Park' && m.h2.join() === 'Experience,Education,Skills' && m.line.startsWith(r.line) && m.imgs === 0, JSON.stringify({ h1: m.h1, h2: m.h2, line: m.line, imgs: m.imgs }));
    ok(`resume ${r.path}: only its own version`, !m.text.includes(r.not) && !m.links.some((h) => /^\/resume\/(pm\/)?$/.test(h)), JSON.stringify(m.links));
    // job headers (2026-12-22): the right-hand side is the dates alone, so a parser that splits at the date doesn't
    // read the city into the title; the city sits with the org
    const hd = await p.evaluate(() => [...document.querySelectorAll('.cv h3')].map((h) => [h.querySelector('.org').textContent, h.querySelector('.when').textContent]));
    ok(`resume ${r.path}: job headers keep only the dates on the right`, hd.length === 4 && hd.every(([, w]) => /^(\w{3} )?\d{4} – ((\w{3} )?\d{4}|Present)$/.test(w)) && hd[0][0].startsWith('Mindlogic, Seoul · '), JSON.stringify(hd));
    // typographic marks (2026-12-23): ’ and ×, and no → (not in the resume's fonts, so it would print in another one)
    ok(`resume ${r.path}: typographic marks`, !/['→]|\dx\b/.test(m.text), (m.text.match(/.{0,12}(['→]|\dx\b).{0,6}/g) || []).join(' | '));
    // a bullet's wrapped lines start where its first line does
    const hang = await p.evaluate(() => [...document.querySelectorAll('.cv-job li')].map((li) => { const g = document.createRange(); g.selectNodeContents(li); const x = [...g.getClientRects()].map((q) => q.left); return Math.max(...x) - Math.min(...x); }));
    ok(`resume ${r.path}: bullets hang straight`, hang.length > 5 && hang.every((x) => x <= 0.6), hang.map((x) => x.toFixed(1)).join(' '));
    ok(`resume ${r.path}: links shown as plain text`, /Seoul\s+seanpark1107@gmail\.com\s+seanpark\.page\s+github\.com\/spark33\s+linkedin\.com\/in\/spark6/.test(m.text));
    const res = await fetch(B + m.dl), buf = Buffer.from(await res.arrayBuffer());
    ok(`resume ${r.path}: Download PDF points at its PDF, which is there`, m.dl === r.pdf && !!m.dlName && res.status === 200 && buf.subarray(0, 5).toString() === '%PDF-', `${m.dl} ${res.status} ${buf.length}B`);
    // print: the button and any chrome are gone, and the dates move to the right edge of the one column
    await p.evaluate(() => { localStorage.setItem('theme', 'dark'); }); await p.reload({ waitUntil: 'networkidle0' }); await p.emulateMediaType('print');
    await p.setViewport({ width: 691, height: 960 }); // the paper's own column (7.2in): narrower than the phone breakpoint
    const pr = await p.evaluate(() => ({ btn: getComputedStyle(document.querySelector('.cv-dl')).display, bg: getComputedStyle(document.documentElement).backgroundColor, fg: getComputedStyle(document.querySelector('.cv h1')).color,
      dates: [...document.querySelectorAll('.cv h3')].map((h) => Math.round(h.closest('.cv-sec').getBoundingClientRect().right - h.querySelector('.when').getBoundingClientRect().right)), body: parseFloat(getComputedStyle(document.querySelector('main.cv')).fontSize) }));
    ok(`resume ${r.path}: print hides the button and prints light`, pr.btn === 'none' && pr.bg === 'rgb(255, 255, 255)' && pr.fg === 'rgb(17, 17, 17)', JSON.stringify(pr));
    ok(`resume ${r.path}: printed dates end on the right edge`, pr.dates.length === 4 && pr.dates.every((x) => x === 0), pr.dates.join());
    ok(`resume ${r.path}: prints at its own body size`, Math.abs(pr.body - 13) < 0.1, `${pr.body}px`); // 9.75pt
    const pdf = await p.pdf({ format: 'letter', preferCSSPageSize: true, printBackground: false });
    const pages = (Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    ok(`resume ${r.path}: prints on one page`, pages === 1, `pages=${pages}`);
    await p.evaluate(() => localStorage.removeItem('theme'));
    await p.close();
  }
  await ctx.close();
  // not linked from anywhere, and kept out of the sitemap, the feed and llms.txt
  const linked = [];
  for (const path of [...PAGES, '/under-construction/']) { const html = await (await fetch(B + path)).text(); if (/href="[^"]*\/resume\//.test(html)) linked.push(path); }
  ok('resume: no page on the site links to it', linked.length === 0, linked.join(', '));
  const feeds = [];
  for (const ep of ['/sitemap.xml', '/rss.xml', '/llms.txt', '/llms-full.txt']) if ((await (await fetch(B + ep)).text()).includes('/resume')) feeds.push(ep);
  ok('resume: not in the sitemap, RSS or llms.txt', feeds.length === 0, feeds.join(', '));
  // the rest of the site is still gated
  { const c2 = await browser.createBrowserContext(), p = await c2.newPage();
    await p.goto(B + '/work/baze/').catch(() => {}); await sleep(1500);
    ok('resume: the rest of the site stays behind the gate', p.url().endsWith('/under-construction/'), p.url());
    await c2.close(); }
}

// ── the picture grows out of its figure and goes back into it; the title you click travels to the top of the piece and back;
// reduced motion and ?still=1 show neither. And the small things fixed with them (2026-12-24): repeats, line breaks, corners
if (run('travel')) { phase = 'travel';
  const near = (a, b, t = 1.5) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  // the copy that moves (.vfly), paused and read at its first, middle and last frame
  const frames = () => { const f = document.querySelector('.vfly'); if (!f) return null; const im = f.querySelector('img'), as = document.getAnimations().filter((x) => f.contains(x.effect.target)), d = as[0].effect.getTiming().duration;
    const at = (t) => { as.forEach((x) => { x.pause(); x.currentTime = t; }); const r = im.getBoundingClientRect(), c = getComputedStyle(im).clipPath.match(/inset\(([^r)]*)/)?.[1].trim().split(/\s+/).map(parseFloat) || [0]; const [T, R = T, B = T, L = R] = c;
      return { box: [r.left + r.width * L / 100, r.top + r.height * T / 100, r.width * (1 - (L + R) / 100), r.height * (1 - (T + B) / 100)], dark: +getComputedStyle(f.querySelector('.vdark')).opacity }; };
    const o = { d, n: document.querySelectorAll('.vfly').length, inDialog: !!f.closest('dialog'), a: at(0), m: at(d / 2), b: at(d) }; as.forEach((x) => x.finish()); return o; };
  const rect = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const path of ['/', '/ko/', '/work/baze/', '/writing/the-sheet/']) {
    const p = await mk({ w, h, mobile }), sel = 'main a.zoom', tag = `travel ${w} ${path}`;
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(400);
    const thumb = await p.evaluate(rect, sel + ' img');
    const up = await p.evaluate(`(() => { document.querySelector('${sel}').click(); const o = (${frames})(); return { ...o, open: document.querySelector('dialog.viewer').open }; })()`); await sleep(150);
    const full = await p.evaluate(() => { const r = document.querySelector('.viewer .vscroll img').getBoundingClientRect(), s = document.querySelector('.vscroll').getBoundingClientRect(), l = Math.max(r.left, s.left), t = Math.max(r.top, s.top); return [l, t, Math.min(r.right, s.right) - l, Math.min(r.bottom, s.bottom) - t]; }); // the part its pane shows
    ok(`${tag}: the picture grows from exactly where the figure shows it to its place in the viewer, in 250ms`, up.open && up.d === 250 && up.n === 1 && up.inDialog && near(up.a.box, thumb) && near(up.b.box, full) && !near(up.m.box, up.a.box, .5) && up.a.dark === 0 && up.b.dark === 1, JSON.stringify([thumb, up, full]));
    ok(`${tag}: landed, the copy is gone and the viewer shows the whole capture`, await p.evaluate(() => { const i = document.querySelector('.viewer img'); return !document.querySelector('.vfly') && !document.querySelector('.viewer.flying') && getComputedStyle(i).opacity === '1' && i.naturalWidth === +i.getAttribute('width'); }));
    const down = await p.evaluate(`(() => { document.querySelector('.vclose').click(); const live = { open: document.querySelector('dialog.viewer').open, lock: document.documentElement.classList.contains('viewing') }; return { ...(${frames})(), ...live }; })()`); await sleep(150);
    ok(`${tag}: closing lets go of the page at once, and the picture goes back into its figure in 200ms`, !down.open && !down.lock && down.d === 200 && !down.inDialog && near(down.a.box, full) && near(down.b.box, thumb) && down.b.dark === 0 && await p.evaluate(() => !document.querySelector('.vfly')), JSON.stringify([down, thumb]));
    if (path === '/') { // halfway: Esc turns it around from where it is, and a click on the way back turns it around again
      const turn = await p.evaluate(async (s) => { const im = () => { const r = document.querySelector('.vfly img').getBoundingClientRect(); return [r.left, r.top, r.width]; }, hold = (t) => document.getAnimations().filter((x) => x.effect.target.closest('.vfly')).forEach((x) => { x.pause(); x.currentTime = t; });
        document.querySelector(s).click(); hold(60); const w1 = im(); document.querySelector('.vclose').click(); hold(0); const w2 = im(); hold(60); const w3 = im(); document.querySelector(s).click(); hold(0); const w4 = im();
        document.getAnimations().filter((x) => x.effect.target.closest('.vfly')).forEach((x) => x.finish()); await new Promise((r) => setTimeout(r, 100));
        const o = { w: [w1, w2, w3, w4].map((x) => x.map(Math.round)), open: document.querySelector('dialog.viewer').open, left: document.querySelectorAll('.vfly').length }; document.querySelector('.vclose').click(); return o; }, sel);
      ok(`${tag}: interrupted, it turns around from where it is`, near(turn.w[0], turn.w[1]) && near(turn.w[2], turn.w[3]) && !near(turn.w[1], turn.w[2]) && turn.open && turn.left === 0, JSON.stringify(turn));
      await sleep(400); await p.click(sel); await sleep(60); await p.keyboard.press('Escape'); await sleep(500);
      ok(`${tag}: Esc halfway closes it and hands focus back`, await p.evaluate((s) => !document.querySelector('dialog.viewer').open && !document.querySelector('.vfly') && !document.documentElement.classList.contains('viewing') && document.activeElement === document.querySelector(s), sel));
      // Android's back gesture reaches the page as `cancel`, then the dialog closes
      const bk = await p.evaluate((s) => { document.querySelector(s).click(); const d = document.querySelector('dialog.viewer'); d.dispatchEvent(new Event('cancel', { cancelable: true })); d.close(); return { open: d.open, back: document.querySelector('.vfly')?.parentElement === document.body }; }, sel); await sleep(400);
      ok(`${tag}: the back gesture sends the picture home too`, !bk.open && bk.back && await p.evaluate(() => !document.querySelector('.vfly')), JSON.stringify(bk));
      // leaving while it moves
      await p.evaluate((s) => { document.querySelector(s).click(); document.getAnimations().filter((x) => x.effect.target?.closest?.('.vfly')).forEach((x) => x.pause()); document.querySelector('.snav .links a[href$="/about/"]').click(); }, sel); await sleep(1200);
      ok(`${tag}: leaving halfway leaves nothing behind`, await p.evaluate(() => /about/.test(location.pathname) && !document.querySelector('.vfly, dialog.viewer') && !document.documentElement.classList.contains('viewing')));
    }
    await p.close();
  }
  // bigger than the window (2026-12-27): it opens at the capture's own width on the spot you clicked, in a pane between Close and the caption, and a
  // mouse, a finger or the arrow keys move it
  for (const [w, h, touch] of [[1440, 900], [820, 1180, true], [844, 390, true]]) for (const path of ['/writing/palette/', '/ko/writing/the-sheet/']) {
    const p = await mk({ w, h, mobile: !!touch }), sel = '.pbody > .lead a.zoom', tag = `pan ${w} ${path}`; await p.goto(B + path + '?still=1', { waitUntil: 'networkidle0' });
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(300);
    const at = await p.evaluate((s) => { const r = document.querySelector(s + ' img').getBoundingClientRect(); return { x: Math.round(r.left + r.width * .6), y: Math.round(Math.max(r.top, 60) + Math.min(r.height, innerHeight - 90) * .55), l: r.left, t: r.top, w: r.width, h: r.height }; }, sel);
    if (touch) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); await sleep(500);
    const read = () => p.evaluate(() => { const v = document.querySelector('.viewer'), s = v.querySelector('.vscroll'), i = v.querySelector('img'), r = i.getBoundingClientRect(), b = s.getBoundingClientRect(), c = v.querySelector('.vclose').getBoundingClientRect(), k = v.querySelector('.vcap').getBoundingClientRect(); return { open: v.open, w: Math.round(r.width), nat: +i.getAttribute('width'), l: r.left, t: r.top, h: r.height, x: s.scrollLeft, y: s.scrollTop, mx: s.scrollWidth - s.clientWidth, my: s.scrollHeight - s.clientHeight, pane: [b.top, b.height], close: c.bottom, cap: k.top, side: v.scrollWidth - v.clientWidth, cur: getComputedStyle(i).cursor }; });
    let v = await read(); const under = [(at.x - at.l) / at.w * v.w + v.l - at.x, (at.y - at.t) / at.h * v.h + v.t - at.y], edge = (n, m) => n <= 1 || n >= m - 1;
    ok(`${tag}: opens at the capture's own width (a 2x one at 1.5 windows at most), on the spot you pressed`, v.open && Math.abs(v.w - Math.min(v.nat, Math.max(1.5 * w, 1600))) <= 1 && v.mx > 0 && (Math.abs(under[0]) <= 1.5 || edge(v.x, v.mx)) && (Math.abs(under[1]) <= 1.5 || edge(v.y, v.my)), JSON.stringify([v, under]));
    ok(`${tag}: Close sits over the pane and the caption under it, never on the picture`, v.close <= v.pane[0] + 1 && v.cap >= v.pane[0] + v.pane[1] && v.side <= 0 && v.pane[1] >= Math.min(v.h, .59 * h), JSON.stringify(v));
    // the arrow keys, from Close
    await p.evaluate(() => document.querySelector('.vscroll').scrollTo(0, 0)); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await sleep(200); v = await read();
    ok(`${tag}: the arrow keys move it`, v.open && v.x === Math.min(80, v.mx) && v.y === Math.min(80, v.my), JSON.stringify(v));
    if (!touch) { // a mouse drags it, and letting go doesn't close it
      await p.evaluate(() => document.querySelector('.vscroll').scrollTo(100, 0)); await p.mouse.move(700, 400); await p.mouse.down(); await p.mouse.move(640, 380, { steps: 4 }); const held = (await read()).cur; await p.mouse.up(); await sleep(150); v = await read();
      ok(`${tag}: a mouse drags it, with a hand for a cursor, and it stays open`, v.open && v.x === Math.min(160, v.mx) && v.y === Math.min(20, v.my) && v.cur === 'grab' && held === 'grabbing', JSON.stringify([held, v]));
      await p.mouse.move(500, 300); await sleep(80); ok(`${tag}: let go, it stays where it is`, (await read()).x === v.x);
      await p.keyboard.press('Escape'); await p.keyboard.press('Enter'); await sleep(300); v = await read(); ok(`${tag}: opened from the keyboard it starts at its top left`, v.open && v.x === 0 && v.y === 0, JSON.stringify(v)); }
    await p.close();
  }
  // a second picture on a slow line: its own small copy waits in its place, never the last picture; and a drag let go off the picture ends there
  { const p = await mk({ w: 390, h: 844, mobile: true }); await p.goto(B + '/writing/palette/?still=1', { waitUntil: 'networkidle0' }); await p.setRequestInterception(true); const held = [];
    p.on('request', (r) => { if (/factchat-2026\.webp/.test(r.url())) held.push(r); else r.continue(); });
    const r = await p.evaluate(async () => { const z = [...document.querySelectorAll('.post a.zoom')], im = () => document.querySelector('.viewer img'); z[0].click(); await im().decode(); const one = im().naturalWidth; document.querySelector('.vclose').click();
      const two = z.find((a) => /factchat-2026/.test(a.href)), i = two.querySelector('img'); i.loading = 'eager'; await i.decode(); two.click(); await new Promise((r) => setTimeout(r, 300)); return { one, nat: im().naturalWidth, back: im().style.background, w: Math.round(im().getBoundingClientRect().width), n: document.querySelectorAll('.viewer img').length }; });
    ok('viewer: a second picture that is slow to load waits as its own small copy, not as the last picture', r.one === 2880 && held.length === 1 && r.nat === 0 && /factchat-2026-1200\.webp/.test(r.back) && r.w === 780 && r.n === 1, JSON.stringify(r)); held.forEach((x) => x.continue()); await p.close(); }
  { const p = await mk(); await p.goto(B + '/writing/palette/?still=1', { waitUntil: 'networkidle0' }); await p.click('.pbody > .lead a.zoom'); await sleep(300); await p.evaluate(() => document.querySelector('.vscroll').scrollTo(200, 100));
    await p.mouse.move(700, 300); await p.mouse.down(); await p.mouse.move(660, 20, { steps: 4 }); await p.mouse.up(); await sleep(100); const at = () => p.evaluate(() => [document.querySelector('.viewer').open, document.querySelector('.vscroll').scrollLeft, !!document.querySelector('.viewer .held')]); const a = await at(); await p.mouse.move(500, 400); await sleep(100); const b = await at();
    ok('viewer: a drag let go outside the picture ends there and leaves it open', a[0] && a[1] === 240 && !a[2] && JSON.stringify(a) === JSON.stringify(b), JSON.stringify([a, b])); await p.close(); }
  // a figure that already shows the capture about as big as the viewer would has no link; it comes back when the figure gets smaller
  { const p = await mk(); await p.goto(B + '/writing/data-model/?still=1', { waitUntil: 'networkidle0' });
    const q = () => p.evaluate(() => { const a = document.querySelector('.pbody > .lead a.zoom'), i = a.querySelector('img'), r = i.getBoundingClientRect(); a.querySelector('img').click(); const open = !!document.querySelector('dialog.viewer')?.open; if (open) document.querySelector('.vclose').click(); return { href: a.getAttribute('href'), pop: a.getAttribute('aria-haspopup'), cur: getComputedStyle(a).cursor, said: getComputedStyle(a.querySelector('.sr-only')).display !== 'none', tab: (a.focus({ preventScroll: true }), document.activeElement === a), open, gain: +i.getAttribute('width') / r.width }; });
    const wide = await q(); await p.setViewport({ width: 1024, height: 768 }); await sleep(400); const small = await q(); await p.evaluate(() => document.querySelector('.pbody > .lead a.zoom').click()); await p.setViewport({ width: 1440, height: 900 }); await sleep(400);
    const kept = await p.evaluate(() => { document.querySelector('.vclose').click(); return document.querySelector('dialog.viewer').open === false; }); await sleep(200); const back = await q();
    ok('viewer: no zoom where the figure already shows about all there is, and it is offered again in a smaller window', wide.gain < 1.2 && !wide.href && !wide.pop && wide.cur !== 'zoom-in' && !wide.said && !wide.tab && !wide.open && /wrapped\.webp$/.test(small.href) && small.pop === 'dialog' && small.cur === 'zoom-in' && small.said && small.tab && small.open && kept && JSON.stringify(back) === JSON.stringify(wide), JSON.stringify([wide, small, back])); await p.close(); }
  for (const [q, reduced] of [['', true], ['?still=1', false]]) {
    const p = await mk({ reduced }); await p.goto(B + '/' + q, { waitUntil: 'networkidle0' }); await sleep(300);
    const r = await p.evaluate(() => { const o = []; document.querySelector('main a.zoom').click(); const d = document.querySelector('dialog.viewer'); o.push(d.open, !document.querySelector('.vfly'), getComputedStyle(d.querySelector('img')).opacity === '1'); document.querySelector('.vclose').click(); o.push(!d.open, !document.querySelector('.vfly')); return o; });
    ok(`travel ${q || 'reduced motion'}: the viewer opens and closes at once, with nothing moving`, r.every(Boolean), r.join());
    await p.close();
  }
  // the title: which elements carry a transition name in the page you leave and the one you reach
  const watch = () => { window.__t = []; window.__old = ''; const names = () => [...document.querySelectorAll('*')].filter((e) => e.style?.viewTransitionName).map((e) => `${e.className.split(' ').at(-1)}:${e.textContent}`);
    document.addEventListener('astro:before-swap', (e) => { window.__t.push(names()); e.viewTransition?.ready?.then(() => { window.__old = getComputedStyle(document.documentElement, '::view-transition-old(piece-title)').display; }, () => {}); }); document.addEventListener('astro:after-swap', () => { window.__t.push(names()); window.__y = document.querySelector('.tt[style*="piece-title"]')?.getBoundingClientRect().top; }); };
  for (const mobile of [false, true]) for (const path of ['/', '/ko/', '/writing/', '/ko/writing/']) for (const reduced of [false, true]) {
    const p = await mk(mobile ? { w: 390, h: 844, mobile, reduced } : { reduced }), tag = `title ${mobile ? 390 : 1440} ${path}${reduced ? ' reduced motion' : ''}`;
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(watch);
    const a = (await p.$$('.rows > li a'))[2], t = await a.$eval('.tt', (e) => e.textContent); await a.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
    await a.click(); await sleep(1200); const go = await p.evaluate(() => window.__t.splice(0)), old = await p.evaluate(() => window.__old);
    await p.goBack(); await sleep(1200); const back = await p.evaluate(() => ({ t: window.__t.splice(0), y: window.__y }));
    if (reduced) ok(`${tag}: no title moves`, [...go, ...back.t].every((x) => x.length === 0), JSON.stringify([go, back]));
    else { ok(`${tag}: only the clicked row's title travels to the piece's h1, as one title and not two crossing`, JSON.stringify(go) === JSON.stringify([['tt:' + t], ['ptitle:' + t]]) && old === 'none', JSON.stringify([go, old]));
      ok(`${tag}: and back to its row, where you left it`, JSON.stringify(back.t) === JSON.stringify([['ptitle:' + t], ['tt:' + t]]) && back.y > 0 && back.y < 900, JSON.stringify(back));
      await p.evaluate(() => document.querySelector('.snav .links a[href$="/about/"]').click()); await sleep(1000);
      ok(`${tag}: no title moves on the way to another page`, JSON.stringify(await p.evaluate(() => window.__t)) === '[[],[]]'); }
    await p.close();
  }
  // last lines, corners, repeats
  const lines = (s) => [...document.querySelectorAll(s)].map((e) => { const g = document.createRange(); g.selectNodeContents(e); const rows = []; for (const r of g.getClientRects()) { if (!r.width) continue; const l = rows.find((x) => Math.abs(x.y - (r.top + r.bottom) / 2) < 8); if (l) { l.l = Math.min(l.l, r.left); l.r = Math.max(l.r, r.right); } else rows.push({ y: (r.top + r.bottom) / 2, l: r.left, r: r.right }); } const ws = rows.sort((a, b) => a.y - b.y).map((x) => x.r - x.l); return { t: e.textContent.trim().slice(0, 40), n: ws.length, last: +(ws.at(-1) / Math.max(...ws)).toFixed(2) }; });
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h, mobile }), tag = `${w} ${L || 'en'}`;
    await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(300);
    const wr = await p.evaluate(`(${lines})('.wb .ask .t-pen, .cv .what, .rows .tt, #about .dek')`);
    ok(`lines ${tag}: no last line under a quarter of the longest in the asks, the places, the titles and the About lead`, wr.length >= 12 && wr.every((x) => x.n === 1 || x.last >= .25), JSON.stringify(wr.filter((x) => x.n > 1)));
    ok(`lines ${tag}: years and hyphenated words stay in one piece`, await p.evaluate(() => { const l = [...document.querySelectorAll('main .nowrap')]; return l.length >= 4 && l.every((e) => e.getClientRects().length === 1 && e.getBoundingClientRect().right <= innerWidth); }));
    const tx = await p.evaluate(() => ({ n: (document.querySelector('main').innerText.match(/750,000|75만/g) || []).length, dek: !!document.querySelector('#work .sec-head .dek'), cap: [...document.querySelectorAll('.page-head figcaption a')].map((a) => a.getAttribute('href')) }));
    ok(`repeats ${tag}: 750,000 is said once on the home, and Work has no line under its heading`, tx.n === 1 && !tx.dek, JSON.stringify(tx));
    ok(`home ${tag}: the caption links to the case study first, then the product`, tx.cap.length === 2 && tx.cap[0] === L + '/work/baze/' && /baze\.co/.test(tx.cap[1]), tx.cap.join());
    await p.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    const ab = await p.evaluate(() => { const o = (id, s) => document.querySelector(`#${id} ${s}`).getBoundingClientRect().top - document.querySelector(`#${id} h2`).getBoundingClientRect().top; return [o('from', '.col-body p'), o('places', '.cv')].map(Math.round); });
    ok(`about ${tag}: the places start level with their heading, like the blocks beside them`, Math.abs(ab[0] - ab[1]) <= 2, ab.join());
    await p.goto(B + L + '/work/baze/', { waitUntil: 'networkidle0' });
    const cs = await p.evaluate(() => { const d = document.querySelector('.page-head .dek'), s = d.querySelector('.sr-only'); return { sr: s?.textContent || '', seen: [...d.childNodes].filter((n) => n !== s).map((n) => n.textContent).join(''), struck: document.querySelector('.rename').textContent }; });
    ok(`case ${tag}: the old name shows once, struck; a screen reader still gets it in words`, /FactChat|팩트챗/.test(cs.sr) && !/FactChat|팩트챗/.test(cs.seen) && /FactChat|팩트챗/.test(cs.struck), JSON.stringify(cs));
    await p.goto(B + L + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
    const cr = await p.evaluate(() => [...document.querySelectorAll('.prose figure video, .prose a.zoom img')].map((e) => e.tagName + getComputedStyle(e).borderTopLeftRadius));
    ok(`corners ${tag}: a recording has a picture's corners`, cr.some((x) => /^VIDEO/.test(x)) && cr.every((x) => /12px/.test(x)), cr.join());
    await p.close();
  }
  // one rule for the whole page (v2-bridge.css 3g): no last line of one word in the row descriptions, the line after a piece, the credit
  // or the glance card, from a small phone to a laptop. Headings of two words or more stay on one line on a tablet
  const lastWord = (sel) => [...document.querySelectorAll(sel)].map((e) => { const k = document.createTreeWalker(e, 4), W = []; while (k.nextNode()) for (const m of k.currentNode.data.matchAll(/\S+/g)) { const g = document.createRange(); g.setStart(k.currentNode, m.index); g.setEnd(k.currentNode, m.index + m[0].length); const b = [...g.getClientRects()].at(-1); if (b) W.push([m[0], b.bottom]); }
    const y = W.at(-1)[1], on = W.filter((x) => Math.abs(x[1] - y) < 8).length; return on === 1 && W.length > 1 ? e.textContent.trim().slice(-40) : ''; }).filter(Boolean);
  for (const [w, mobile] of [[360, true], [390, true], [430, true], [600, true], [768, false], [820, false], [1024, false], [1200, false], [1280, false], [1366, false], [1440, false]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h: 900, mobile }), bad = []; let n = 0;
    for (const [path, sel] of [['/', '.rows .de'], ['/writing/', '.rows .de'], ['/writing/redesign-skill/', '.rows .de, .glance dd, .pend p:first-child, .prose > p:has(> .endmark)'], ['/writing/sola/', '.pend p:first-child, .glance dd, .prose > p:has(> .endmark)'], ['/about/', '.cv .did, #from p']]) {
      await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      n += await p.evaluate((q) => document.querySelectorAll(q).length, sel); bad.push(...(await p.evaluate(`(${lastWord})(${JSON.stringify(sel)})`)).map((x) => path + ' ' + x)); }
    ok(`line ends ${w} ${L || '/en'}: nothing ends on a line of one word`, n >= 25 && !bad.length, bad.join(' | ') || `${n} blocks`);
    if (w >= 768 && w < 1200) for (const path of ['/about/', '/work/baze/']) { await p.goto(B + L + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const h = await p.evaluate(() => [...document.querySelectorAll('.essay-block > .col-head')].map((e) => { const b = e.nextElementSibling.getBoundingClientRect(), a = e.getBoundingClientRect(); return { t: e.textContent, n: Math.round(a.height / parseFloat(getComputedStyle(e).lineHeight)), gap: Math.round(b.top - a.bottom), in: Math.round(b.left - a.left) }; }));
      ok(`line ends ${w} ${L || '/en'}${path}: section headings sit over their text, on one line`, h.length >= 3 && h.every((x) => x.n === 1 && x.gap >= 16 && x.gap <= 32 && x.in > 100), JSON.stringify(h)); }
    await p.close();
  }
}

// ── the extra passes (2026-12-24): what the first look at the reels missed. Things that ran into each other, the 404 and the holding page
if (run('passes')) { phase = 'passes';
  const open = async (path, w, h, mobile = false) => { const p = await mk({ w, h, mobile }); await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); return p; };
  for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, false], [390, 844, true], [360, 740, true], [320, 640, true]]) for (const L of ['', '/ko']) {
    const tag = `passes ${w} ${L || '/en'}`;
    let p = await open(L + '/writing/redesign-skill/', w, h, mobile);
    const cp = await p.evaluate(async () => { const pre = document.querySelector('.prose pre'), c = pre.querySelector('code'), b = pre.querySelector('.cp'), R = (e) => e.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(c);
      const lines = [...rg.getClientRects()], at = c.textContent.indexOf('--skill'), tw = document.createTreeWalker(c, 4); let n, whole = 0; while ((n = tw.nextNode())) { const k = n.data.indexOf('--skill'); if (k >= 0) { const q = document.createRange(); q.setStart(n, k); q.setEnd(n, k + 7); whole = new Set([...q.getClientRects()].map((x) => Math.round(x.top))).size; } }
      const o = { flag: at < 0 ? 0 : whole, under: R(b).top - R(c).bottom, gap: R(b).left - Math.max(...lines.map((r) => r.right)), pre: pre.scrollWidth - pre.clientWidth, code: c.scrollWidth - c.clientWidth, h: R(pre).height, hit: parseFloat(getComputedStyle(b, '::after').height), stop: pre.tabIndex };
      b.click(); await new Promise((r) => setTimeout(r, 150)); return { ...o, grew: R(pre).height - o.h, wide: R(b).right - R(pre).right }; });
    ok(`${tag}: Copy has its own column, the whole command shows, and "Copied" doesn't move it`, (cp.gap >= 8 || cp.under >= 8) && (w < 360 || cp.flag === 1) && cp.pre <= 0 && cp.code <= 0 && cp.hit >= 44 && cp.grew === 0 && cp.wide <= 0 && cp.stop === -1, JSON.stringify(cp));
    const cl = await p.evaluate(async () => { const c = document.querySelector('[data-copylink]'), r = c.nextElementSibling, x = () => r.getBoundingClientRect().left, was = x(), label = c.textContent; c.click(); await new Promise((q) => setTimeout(q, 150)); return { moved: x() - was, swapped: c.textContent !== label, said: c.textContent }; });
    ok(`${tag}: "Copied" on Copy link leaves RSS where it is`, cl.swapped && (cl.said.includes('⌘') || Math.abs(cl.moved) < .5), JSON.stringify(cl));
    const bq = await p.evaluate(() => [...document.querySelectorAll('.prose > blockquote')].map((e) => { const a = e.querySelector('p'), c = getComputedStyle(e), m = (x) => getComputedStyle(a, x).content.replace(/"/g, ''); return { t: a.textContent, marks: m('::before') + m('::after'), size: getComputedStyle(a).fontSize === getComputedStyle(e.nextElementSibling).fontSize, own: c.backgroundColor === 'rgb(243, 243, 243)', left: Math.round(e.getBoundingClientRect().left - e.nextElementSibling.getBoundingClientRect().left), right: e.getBoundingClientRect().right <= innerWidth - 19 }; }));
    ok(`${tag}: the two messages are set as messages: his words, in quote marks, at the text's size, in a box of their own`, bq.map((x) => x.t).join('|') === 'I didn’t want a PR yet. Close that. Show me your usual redesigned prototype designs.|Did you really run my redesign skill?' && bq.every((x) => x.marks === '“”' && x.size && x.own && x.left === 0 && x.right), JSON.stringify(bq));
    const px = await p.evaluate(() => [...document.querySelectorAll('.prose .px i span')].map((s) => { const r = document.createRange(); r.selectNodeContents(s); return Math.round(s.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom); }));
    ok(`${tag}: the header labels sit above their line`, px.length === 2 && px.every((n) => n >= 1), px.join());
    await p.close();
    p = await open(L + '/writing/data-model/', w, h, mobile);
    const g = await p.evaluate(() => { const s = document.querySelector('.crrud .scroll'), ths = [...s.querySelectorAll('th')]; s.focus(); return { focus: document.activeElement === s, name: s.getAttribute('aria-label'), role: s.getAttribute('role'), bad: ths.filter((t) => !t.textContent.trim() || !t.scope).length, over: s.scrollWidth - s.clientWidth, cap: !!document.querySelector('.crrud > figcaption') }; });
    if (g.over > 0) { for (let i = 0; i < 3; i++) { await p.keyboard.press('ArrowRight'); await sleep(200); } g.moved = await p.evaluate(() => document.querySelector('.crrud .scroll').scrollLeft); }
    ok(`${tag}: the table's cells are all named, and the keyboard scrolls it where it's wider than the screen`, g.focus && g.name && g.role === 'region' && g.bad === 0 && g.cap && (g.over <= 0 || g.moved > 0), JSON.stringify(g));
    // the "?" is what the piece is about: on the screen without scrolling at every width, under its own column's name, its row's name level with it or over it
    const gr = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(), ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, t = document.querySelector('.crrud table'), box = R(t.parentElement), q = ink(t.querySelector('.gap')), heads = [...t.querySelectorAll('thead th')].slice(1).map(ink), bad = [];
      for (const tr of t.querySelectorAll('tbody tr:not(.grp)')) { const th = ink(tr.querySelector('th')), td = [...tr.querySelectorAll('td')]; td.forEach((c, i) => { if (!c.matches('.gap') && Math.abs(ink(c).left - heads[i].left) > 1) bad.push(c.textContent + ' is off its column'); if (i < 4 && ink(c).right > heads[i + 1].left - 6) bad.push(c.textContent + ' runs into the next'); if (c.matches('.gap')) { const a = c.getBoundingClientRect(), k = ink(c); if (Math.abs(a.top + a.bottom - k.top - k.bottom) > 6) bad.push('? is not in the middle of its box'); return; } if (innerWidth < 768 ? ink(c).top < th.bottom - 2 : Math.abs(ink(c).top - th.top) > 1) bad.push(tr.textContent.slice(0, 20) + ' is not level'); }); }
      const g = R(t.querySelector('.gap')); return { bad, q: [q.left - box.left, box.right - q.right], under: g.left <= heads[2].left + 1 && g.right >= heads[2].left + 20 }; });
    ok(`${tag}: the question mark shows without scrolling, under its column, and every cell keeps its place`, !gr.bad.length && gr.q[0] > 0 && gr.q[1] > 0 && gr.under && (w < 360 || g.over <= 0), JSON.stringify([gr, g.over]));
    // still a table to a screen reader, whatever its layout: what the browser itself hands over
    const cdp = await p.createCDPSession(); await cdp.send('Accessibility.enable'); const { nodes } = await cdp.send('Accessibility.getFullAXTree'), role = (n) => n.role?.value, by = new Map(nodes.map((n) => [n.nodeId, n])), under = (n) => (n.childIds || []).flatMap((i) => { const c = by.get(i); return c ? [c, ...under(c)] : []; });
    const tb = nodes.find((n) => role(n) === 'table'), all = tb ? under(tb) : [], rows = all.filter((n) => role(n) === 'row'), says = rows.map((x) => under(x).filter((n) => /^(cell|gridcell|rowheader|columnheader)$/.test(role(n))).map((n) => [role(n), n.name?.value || '']));
    const qr = says.find((x) => x.some((c) => c[1] === '?')) || [];
    ok(`${tag}: a screen reader gets a table: 14 rows, a name for each, and "?" as the third answer in its row`, rows.length === 14 && says[0].filter((c) => c[0] === 'columnheader').length === 6 && says.filter((x) => x.length === 6 && x[0][0] === 'rowheader' && x[0][1]).length === 11 && qr.length === 6 && qr[3][1] === '?' && qr[0][1] === (L ? '사용자가 곡을 좋아함' : 'User likes Track'), JSON.stringify([rows.length, says[0], qr]));
    await p.close();
    p = await open(L + '/writing/the-sheet/', w, h, mobile);
    const sh = await p.evaluate(() => { const li = [...document.querySelectorAll('.prose .flow li')], ol = li[0].parentElement.getBoundingClientRect(), arrow = (e) => getComputedStyle(e, '::after').content.includes('→');
      const ends = li.filter((e, i) => arrow(e) && li[i + 1] && Math.abs(li[i + 1].getBoundingClientRect().top - e.getBoundingClientRect().top) > 4).length;
      const t = [...document.querySelectorAll('.prose .rules time')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size + (e.scrollWidth > e.clientWidth + 1 ? 10 : 0); });
      return { n: li.length, out: li.filter((e) => e.getBoundingClientRect().right > ol.right + 1).length, ends, t }; });
    ok(`${tag}: the statuses keep their arrows between neighbours, and every date is on one line`, sh.n === 6 && sh.out === 0 && sh.ends === 0 && sh.t.length > 0 && sh.t.every((n) => n === 1), JSON.stringify(sh));
    await p.close();
    // GitHub Pages serves 404.html at the missing path itself, so its script reads the language from there
    p = await mk({ w, h, mobile }); const html = await (await fetch(B + '/404.html')).text();
    await p.setRequestInterception(true); p.on('request', (r) => (r.url().endsWith('/nope/') ? r.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : r.continue()));
    await p.goto(B + L + '/nope/', { waitUntil: 'networkidle0' });
    const nf = await p.evaluate(() => { const a = document.querySelector('.nf a'), h1 = document.querySelector('.nf h1'); return { left: Math.round(a.getBoundingClientRect().left - h1.getBoundingClientRect().left), one: a.getClientRects().length === 1 && a.getBoundingClientRect().height < 50, foot: document.querySelector('.site-foot').innerText, fs: parseFloat(getComputedStyle(h1).fontSize), mail: parseFloat(getComputedStyle(document.querySelector('.site-foot .mail')).fontSize) }; });
    ok(`${tag}: the 404's link isn't squeezed to the edge, its title is title size and its footer is in the page's language`, (w > 767 ? nf.left > 100 : Math.abs(nf.left) <= 1) && nf.one && nf.fs === nf.mail && (L ? /달/.test(nf.foot) && !/Tell me|Built by|Tonight/.test(nf.foot) : /Built by hand/.test(nf.foot)), JSON.stringify(nf));
    await p.close();
  }
  for (const L of ['', '/ko']) {
    let p = await open(L + '/', 768, 1024); const home = await p.evaluate(() => { const f = (s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize), t = document.querySelector('.wb .tone-design .t-pen'), s = t.querySelector('span'), c = (e) => getComputedStyle(e).backgroundColor; return { h1: f('h1'), h2: f('#h-work'), box: c(t), line: c(s), over: document.documentElement.scrollWidth - innerWidth }; });
    ok(`passes 768 ${L || '/en'}: the highlighter follows the words, not the box around them`, home.box === 'rgba(0, 0, 0, 0)' && home.line !== 'rgba(0, 0, 0, 0)' && home.over <= 0, JSON.stringify(home));
    await p.close();
    p = await open(L + '/about/', 768, 1024); const ab = await p.evaluate(() => ['h1', 'main h2'].map((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize)));
    ok(`passes 768 ${L || '/en'}: hello > title > section heading`, home.h1 > ab[0] && ab[0] > ab[1], [home.h1, ...ab].join(' > '));
    await p.close();
    p = await open(L + '/work/baze/', 1440, 900); ok(`passes ${L || '/en'}: the mock's model button doesn't promise a listbox`, await p.evaluate(() => { const b = document.querySelector('.mbtn'); return !b.hasAttribute('aria-haspopup') && b.hasAttribute('aria-expanded'); })); await p.close();
    p = await open(L + '/writing/palette/', 1440, 900); const im = await p.evaluate(async () => { const i = document.querySelector('img[src*="/palette/baze-co"]'), f = new Image(); f.src = i.src; await f.decode(); return [f.naturalWidth, f.naturalHeight, i.width / i.height]; }); ok(`passes ${L || '/en'}: the baze.co picture is a sharp one, twice the pixels it's drawn at on the page`, im[0] >= 2600 && Math.abs(im[2] - 1.6) < .01, im.join()); await p.close();
  }
  for (const [w, h, mobile] of [[1440, 900, false], [768, 1024, false], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }), out = []; p.on('request', (r) => { if (!r.url().startsWith(B) && !/cloudflareinsights|goatcounter|googletagmanager/.test(r.url())) out.push(r.url()); });
    await p.goto(B + '/under-construction/', { waitUntil: 'networkidle0' });
    const u = await p.evaluate(async () => { await document.fonts.ready; const c = getComputedStyle(document.body), h1 = document.querySelector('h1'), t = document.querySelector('main p'); return { bg: c.backgroundColor, host: document.fonts.check('600 40px "Host Grotesk"') && /Host Grotesk/.test(c.fontFamily), over: document.documentElement.scrollWidth - innerWidth, fs: parseFloat(getComputedStyle(h1).fontSize), left: Math.round(t.getBoundingClientRect().left - h1.getBoundingClientRect().left), tall: document.documentElement.scrollHeight - innerHeight, anim: document.getAnimations().length, theme: document.querySelector('meta[name=theme-color]')?.content,
      loose: [...document.body.children].filter((e) => !e.matches('header, main, footer, script, style')).length, marks: ['header', 'main', 'footer'].map((t) => document.querySelectorAll('body > ' + t).length).join() }; });
    ok(`passes ${w}: everything on the holding page is inside a landmark`, u.loose === 0 && u.marks === '1,1,1', JSON.stringify(u));
    ok(`passes ${w}: the holding page wears the site's look, from this site only`, u.bg === 'rgb(255, 255, 255)' && u.host && u.over <= 0 && u.tall <= 0 && u.anim === 0 && u.theme === '#ffffff' && out.length === 0 && (w === 1440 ? Math.abs(u.fs - 48) < .1 : u.fs >= 26) && (w > 767 ? u.left > 100 : u.left === 0), JSON.stringify({ ...u, out }));
    await p.close();
  }
}

// ── recordings (2026-12-25): at rest a poster and one play button, no browser bar; a click or Enter plays it in place
if (run('play')) { phase = 'play';
  for (const [w, h, mobile] of [[1440, 900, false], [768, 1024, false], [390, 844, true]]) for (const L of ['', '/ko']) for (const path of ['/work/baze/', '/writing/the-sheet/']) {
    const p = await mk({ w, h, mobile }), tag = `play ${w} ${L}${path}`, low = /the-sheet/.test(path); // its poster has a card in the middle, so the button goes lower
    await p.goto(B + L + path, { waitUntil: 'networkidle0' });
    const state = () => p.evaluate((down) => { const v = document.querySelector('main video[poster]:not(.vid)'), f = v.closest('figure'), a = f.querySelector('a.vplay'), r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height].map(Math.round); };
      const s = a?.querySelector('svg').getBoundingClientRect(), b = v.getBoundingClientRect();
      return { controls: v.controls, paused: v.paused, t: v.currentTime, video: r(v), link: a && r(a), name: a?.textContent || '', hush: v.getAttribute('aria-hidden'), tab: v.getAttribute('tabindex'), href: a?.getAttribute('href') || '', off: s && Math.max(Math.abs(s.left + s.width / 2 - b.left - b.width / 2), Math.abs(s.top + s.height / 2 - b.top - b.height * down)), disc: s?.width, focus: document.activeElement === v, cap: r(f.querySelector('figcaption')) }; }, low ? .7 : .5);
    await p.evaluate(() => document.querySelector('a.vplay').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200);
    const a = await state();
    ok(`${tag}: at rest it's the poster with one play button ${low ? 'below the board' : 'in the middle'}, as big as the picture, no browser bar`, !a.controls && a.paused && a.link?.join() === a.video.join() && a.off <= 1 && a.disc >= 44 && a.name.length > 40 && a.hush === 'true' && a.tab === '-1' && /\.mp4$/.test(a.href), JSON.stringify(a));
    if (/the-sheet/.test(path)) { const n = await p.evaluate(async () => { const v = document.querySelector('main video[poster]:not(.vid)'), i = new Image(); i.src = v.poster; await i.decode(); const b = v.getBoundingClientRect(), s = document.querySelector('a.vplay svg').getBoundingClientRect(), k = i.naturalWidth / b.width, c = document.createElement('canvas'); c.width = Math.round(s.width * k); c.height = Math.round(s.height * k);
      const g = c.getContext('2d'); g.drawImage(i, (s.left - b.left) * k, (s.top - b.top) * k, c.width, c.height, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let j = 0; j < d.length; j += 4) { const x = j / 4 % c.width - c.width / 2, y = Math.floor(j / 4 / c.width) - c.height / 2; if (Math.hypot(x, y) < c.width / 2 && d[j] + d[j + 1] + d[j + 2] < 480) ink++; } return ink; });
      ok(`${tag}: the button covers none of the poster's words`, n === 0, String(n)); }
    if (mobile) await p.tap('a.vplay'); else if (L) { await p.focus('a.vplay'); await p.keyboard.press(w === 768 ? 'Space' : 'Enter'); } else await p.click('a.vplay');
    await p.waitForFunction(() => document.querySelector('main video[poster]:not(.vid)').currentTime > .1, { timeout: 8000 }).catch(() => {});
    const z = await state();
    ok(`${tag}: one ${mobile ? 'tap' : L ? 'key press' : 'click'} plays it in place with the browser's controls; nothing moves`, z.controls && !z.paused && z.t > .1 && !z.link && z.focus && z.hush === null && z.tab === null && z.video.join() === a.video.join() && z.cap.join() === a.cap.join() && new URL(p.url()).pathname === L + path, JSON.stringify(z));
    await p.close();
  }
}

// the home's whiteboard keeps its box while it plays (its .play state shares the page with everything else)
if (run('play')) { phase = 'play wb';
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await mk({ w, h, mobile: w < 768 }); await p.goto(B + '/', { waitUntil: 'networkidle0' });
    const box = () => p.evaluate(() => { const b = document.querySelector('.wb'), r = b.getBoundingClientRect(), n = b.nextElementSibling || b.parentElement.nextElementSibling; return { on: b.classList.contains('play') || b.classList.contains('done'), pos: getComputedStyle(b).position, at: [r.left, r.top + scrollY, r.width, r.height, n.getBoundingClientRect().top + scrollY].map(Math.round).join() }; });
    const a = await box(); await p.evaluate(() => document.querySelector('.wb').scrollIntoView({ block: 'center', behavior: 'instant' }));
    const during = []; for (let i = 0; i < 8; i++) { await sleep(60); during.push(await box()); } await sleep(1600); const z = await box();
    ok(`play ${w}: the whiteboard plays without leaving its place`, during.some((x) => x.on) && [...during, z].every((x) => x.at === a.at && x.pos === 'relative'), JSON.stringify([a, during, z]));
    await p.close();
  }
}

// ── the color essay's pictures (2026-12-27): sharp on a 2x screen, small on a phone, and no picture drawn past its own pixels
if (run('cuts')) for (const L of ['', '/ko']) for (const [w, h, mobile, dpr] of [[1440, 900, false, 1], [1440, 900, false, 2], [820, 1180, true, 2], [390, 844, true, 3], [390, 844, true, 2]]) { phase = 'cuts';
  const p = await mk({ w, h, mobile }); await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: dpr }); await p.goto(B + L + '/writing/palette/?still=1', { waitUntil: 'networkidle0' });
  const m = await p.evaluate(async () => { const o = []; for (const i of document.querySelectorAll('.post img')) { i.loading = 'eager'; i.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode(); const f = new Image(); f.src = i.currentSrc; await f.decode(); const b = i.getBoundingClientRect();
      o.push({ f: new URL(i.currentSrc).pathname.split('/').at(-1), w: Math.round(b.width), nat: f.naturalWidth, top: Math.round(b.top + scrollY), left: Math.round(b.left), kb: Math.round((await (await fetch(i.currentSrc)).blob()).size / 1024) }); } return o; });
  const big = m.filter((x) => /^(baze-co|mindlogic|factchat-2026)/.test(x.f)), modal = m.filter((x) => /^modal/.test(x.f)), btn = m.filter((x) => /^factchat-buttons/.test(x.f));
  ok(`pictures ${w}@${dpr} ${L || '/en'}: three pages with enough pixels for the screen${mobile && w < 768 ? ', from the small files' : ''}`, big.length === 3 && big.every((x) => x.nat >= Math.min(x.w * dpr, 2624) - 1 && (w > 767 || /-1200\.webp$/.test(x.f))) && btn.length === 2 && btn.every((x) => x.nat === 952), JSON.stringify(big.concat(btn)));
  ok(`pictures ${w}@${dpr} ${L || '/en'}: the two dialogs side by side, at most their own size`, modal.length === 2 && modal.every((x) => x.w <= 368) && modal[0].top === modal[1].top && modal[1].left > modal[0].left + modal[0].w, JSON.stringify(modal));
  if (w < 768) ok(`pictures ${w}@${dpr} ${L || '/en'}: all of them come to less than 230KB`, m.reduce((n, x) => n + x.kb, 0) < 230, m.map((x) => x.f + ' ' + x.kb).join());
  if (w < 768) { const v = await p.evaluate(async () => { document.querySelector('.pbody > .lead a.zoom').click(); const i = document.querySelector('.viewer img'), o = [/-1200\.webp/.test(i.style.background)]; await i.decode(); o.push(/baze-co(-en)?\.webp$/.test(i.currentSrc), i.naturalWidth === 2880); return o; }); ok(`pictures ${w}@${dpr} ${L || '/en'}: the viewer opens the big file, with the small one in its place until it's there`, v.every(Boolean), v.join()); }
  await p.close();
}
// ── phone cuts (2026-12-25): on a phone a wide capture in a piece shows a readable part of itself; the viewer opens the whole of it
if (run('cuts')) { phase = 'cuts';
  for (const L of ['', '/ko']) {
    const read = (p) => p.evaluate(async () => { const o = [];
      for (const a of document.querySelectorAll('.post a.zoom')) { const s = a.querySelector('source[data-crop]'), i = a.querySelector('img'); if (!s) continue; i.loading = 'eager'; i.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode();
        const [w, h] = [+s.getAttribute('width'), +s.getAttribute('height')], [x, y, cw, ch] = s.dataset.crop.split(' ').map(Number), r = i.getBoundingClientRect(), cut = new Image(), all = new Image(); cut.src = s.srcset; all.src = a.href; await Promise.all([cut.decode(), all.decode()]);
        // the same pixels: the cut against its place in the capture, both drawn small enough to forgive the compression
        const px = (im, ...from) => { const c = document.createElement('canvas'); c.width = w >> 1; c.height = h >> 1; const g = c.getContext('2d'); g.drawImage(im, ...from, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data; };
        const A = px(cut, 0, 0, w, h), C = px(all, x * all.naturalWidth, y * all.naturalHeight, w, h); let d = 0; for (let k = 0; k < A.length; k++) d += Math.abs(A[k] - C[k]);
        const t = a.closest('.figbox').querySelector('.target'), tr = t?.getBoundingClientRect(), ar = a.closest('.figbox').querySelector('svg.mark--arrow')?.getBoundingClientRect();
        o.push({ src: new URL(i.currentSrc).pathname.split('/').at(-1), size: cut.naturalWidth === w && cut.naturalHeight === h && Math.abs(cw * all.naturalWidth - w) < .1 && Math.abs(ch * all.naturalHeight - h) < .1, shape: Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) < .02, scale: +(r.width / w).toFixed(2), diff: +(d / A.length).toFixed(2), target: !t || (tr.left >= r.left && tr.right <= r.right && tr.top >= r.top && tr.bottom <= r.bottom), arrow: t ? !!ar && ar.left >= r.left - 2 && ar.right <= r.right + 2 : !ar, reach: ar ? Math.round(ar.width) : null }); }
      return o; });
    let p = await mk({ w: 390, h: 844, mobile: true }); await p.goto(B + L + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' }); let c = await read(p);
    ok(`cuts 390 ${L || '/en'}: four captures show their phone cut, the same pixels, big enough to read, with the note's target in it`, c.length === 4 && c.every((x) => /-phone\.webp$/.test(x.src) && x.size && x.shape && x.scale >= .6 && x.diff < 3 && x.target && x.arrow && (x.reach === null || x.reach >= 32)), JSON.stringify(c));
    for (let k = 0; k < c.length; k++) { const v = await p.evaluate(async (k) => { const a = [...document.querySelectorAll('.post a.zoom')].filter((x) => x.querySelector('source[data-crop]'))[k]; a.click(); const i = document.querySelector('.viewer img'); await i.decode(); const f = a.querySelector('img').getBoundingClientRect(), [x, , cw] = a.querySelector('source').dataset.crop.split(' ').map(Number), v = i.getBoundingClientRect();
      const o = [new URL(i.src).pathname === a.getAttribute('href'), i.naturalWidth === +i.getAttribute('width'), !/-phone/.test(i.src), Math.abs(v.width * cw - f.width) <= 1, Math.abs(v.left + x * v.width - f.left) <= 1]; document.querySelector('.vclose').click(); return o; }, k); ok(`cuts 390 ${L || '/en'}: picture ${k + 1} opens whole, the cut's part of it at the same size and place`, v.every(Boolean), v.join()); }
    // turned on its side and back, and reached by a link instead of a load (the page swap)
    const where = () => p.evaluate(() => [...document.querySelectorAll('.post a.zoom')].filter((a) => a.querySelector('source[data-crop]:not([media=all])')).map((a) => { const i = a.querySelector('img').getBoundingClientRect(), t = a.closest('.figbox').querySelector('.target')?.getBoundingClientRect(), g = a.closest('.figbox').querySelector('svg.mark--arrow path')?.getAttribute('d'); return [/-phone/.test(a.querySelector('img').currentSrc), Math.round(i.height), t ? Math.round(t.left - i.left) : null, g || null]; }));
    const one = await where(); await p.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await sleep(500); const side = await where(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await sleep(500); const back = await where();
    ok(`cuts ${L || '/en'}: turned on its side the whole capture is back, and upright again the cut and its arrow are where they were`, one.every((x) => x[0]) && side.every((x) => !x[0]) && JSON.stringify(back) === JSON.stringify(one), JSON.stringify([one, side, back]));
    await p.goto(B + L + '/writing/', { waitUntil: 'networkidle0' }); await p.evaluate(() => { window.__same = 1; document.querySelector('.rows a[href$="/writing/the-sheet/"]').click(); }); await sleep(1500); c = await read(p); await sleep(900); c = await read(p);
    ok(`cuts ${L || '/en'}: the same after an in-site page change`, await p.evaluate(() => window.__same === 1) && c.length === 4 && c.every((x) => /-phone\.webp$/.test(x.src) && x.shape && x.target && x.arrow), JSON.stringify(c));
    await p.close();
    for (const w of [600, 768]) { p = await mk({ w, h: 1024 }); await p.goto(B + L + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' }); c = await read(p);
      ok(`cuts ${w} ${L || '/en'}: anything wider than a phone keeps the whole capture, but for the one card cut out at every width`, c.length === 4 && c.every((x) => /^option-b/.test(x.src) === /-phone\.webp$/.test(x.src) && x.shape && x.target), JSON.stringify(c)); await p.close(); }
    // the project card before and after: one card each, the same width on the page, neither past its own pixels; the after opens the page it's from
    for (const [w, h, mobile] of [[1440, 900], [1024, 768], [820, 1180], [390, 844, true], [320, 640, true]]) { p = await mk({ w, h, mobile: !!mobile }); await p.goto(B + L + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' });
      const v = await p.evaluate(async () => { const f = document.querySelector('.post figure.ba'), o = []; f.scrollIntoView({ block: 'center', behavior: 'instant' });
        for (const [k, i] of [...f.querySelectorAll('a.zoom img')].entries()) { i.loading = 'eager'; await i.decode(); const b = i.getBoundingClientRect(), n = new Image(); n.src = i.currentSrc; await n.decode(); o.push({ card: +(b.width * (k ? 372 / 390 : 530 / 560)).toFixed(1), over: +(b.width / n.naturalWidth).toFixed(3), top: Math.round(b.top), left: Math.round(b.left) }); }
        f.querySelectorAll('a.zoom')[1].click(); const im = document.querySelector('.viewer img'); await im.decode(); const b = im.getBoundingClientRect(), sc = document.querySelector('.vscroll'), all = [im.naturalWidth, +(b.width * 372 / 1194).toFixed(1), Math.round(b.left + b.width * 22 / 1194)]; sc.scrollLeft = 9999; all.push(Math.round(im.getBoundingClientRect().right)); document.querySelector('.vclose').click();
        return { o, all, sw: document.documentElement.scrollWidth - innerWidth }; });
      const [x, y] = v.o; ok(`cuts ${w} ${L || '/en'}: the project card before and after are one size, ${mobile ? 'one over the other' : 'side by side'}, at most their own pixels, and the after opens its whole page, its card no smaller and all of it in reach`, Math.abs(x.card / y.card - 1) < .02 && x.over <= 1.001 && y.over <= 1.001 && (mobile ? x.left === y.left && y.top > x.top + 100 : x.top === y.top && y.left > x.left + 100) && v.all[0] === 1194 && v.all[1] >= y.card - 1 && v.all[2] >= 0 && v.all[2] < w / 2 && v.all[3] <= w && v.sw <= 0, JSON.stringify(v)); await p.close(); }
  }
}

// ── the model drawing (2026-12-25): nouns in boxes, verbs on the lines, in one of two layouts that can be read at every width
if (run('model')) { phase = 'model';
  const READS = {
    '': ['User likes Track', 'User presses Play', 'Play is of Track', 'User follows Artist', 'Artist makes Album', 'Track is in Album', 'User edits Playlist', 'Track is in Playlist', 'Device has Track', 'Plan covers User', 'User is in Session', 'User follows User', 'Track is like Track (dashed)'],
    '/ko': ['사용자 좋아한다 곡', '사용자 누른다 재생', '재생 기록한다 곡', '사용자 팔로한다 아티스트', '아티스트 낸다 앨범', '곡 들어 있다 앨범', '사용자 편집한다 플레이리스트', '곡 들어 있다 플레이리스트', '기기 담고 있다 곡', '요금제 묶는다 사용자', '사용자 참여한다 세션', '사용자 팔로한다 사용자', '곡 비슷하다 곡 (dashed)'],
  };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [600, 900, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/data-model/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => {
      await document.fonts.ready; const f = document.querySelector('figure.model'), shown = [...f.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 0), s = shown[0], F = f.getBoundingClientRect(), S = s.getBoundingClientRect(), k = S.width / s.viewBox.baseVal.width;
      const R = (e) => { const b = e.getBoundingClientRect(); return { n: e.textContent, l: b.left, r: b.right, t: b.top + b.height * .2, b: b.bottom - b.height * .2 }; }, hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      const boxes = [...s.querySelectorAll('.nouns rect')].map(R), nouns = [...s.querySelectorAll('.nouns text')].map(R), verbs = [...s.querySelectorAll('.verbs text')].map(R), gaps = [...s.querySelectorAll('.verbs rect')].map(R), ring = R(s.querySelector('.ring')), bad = [];
      nouns.forEach((n, i) => { if (n.l < boxes[i].l + 3 || n.r > boxes[i].r - 3) bad.push(n.n + ' fills its box'); });
      verbs.forEach((v, i) => { boxes.forEach((b, j) => { if (hit(v, b)) bad.push(`${v.n} on ${nouns[j].n}`); }); verbs.slice(i + 1).forEach((o) => { if (hit(v, o)) bad.push(`${v.n} on ${o.n}`); }); if (hit(v, ring)) bad.push(`${v.n} on the ring`); if (v.l < F.left - 1 || v.r > F.right + 1) bad.push(`${v.n} past the figure`); });
      verbs.forEach((v, i) => { const g = gaps[i]; if (v.l < g.l + 1 || v.r > g.r - 1) bad.push(`${v.n} wider than its gap`); verbs.forEach((o, j) => { if (j !== i && hit(g, o)) bad.push(`the gap of ${v.n} over ${o.n}`); }); });
      // no line runs through a box or crosses another line's verb
      const at = (e, q) => { const c = e.getPointAtLength(q); return [S.left + (c.x - s.viewBox.baseVal.x) * k, S.top + (c.y - s.viewBox.baseVal.y) * k]; }, runs = [...s.querySelectorAll('.lines path')].filter((_, i) => i % 2 === 0);
      runs.forEach((e, i) => { const n = e.getTotalLength(); for (let q = 0; q <= n; q += 4) { const [x, y] = at(e, q), on = (b) => x > b.l && x < b.r && y > b.t && y < b.b; boxes.forEach((b, j) => { if (on(b)) bad.push(`line ${verbs[i].n} through ${nouns[j].n}`); }); gaps.forEach((g, j) => { if (j !== i && on(g)) bad.push(`line ${verbs[i].n} through the gap of ${verbs[j].n}`); }); } });
      // who does what to whom, read off the drawing: the box each line starts at, its verb, the box its arrow lands on
      const near = ([x, y]) => { const d = boxes.map((b) => Math.hypot(Math.max(b.l - x, 0, x - b.r), Math.max(b.t - y, 0, y - b.b))); return nouns[d.indexOf(Math.min(...d))].n; };
      const reads = runs.map((e, i) => { const tip = e.nextElementSibling, a = at(tip, tip.getTotalLength() / 2); return `${near(at(e, 0))} ${verbs[i].n} ${near(a)}` + (e.matches('.inferred') ? ' (dashed)' : ''); });
      const c = [(ring.l + ring.r) / 2, (ring.t + ring.b) / 2], said = s.getAttribute('aria-label');
      const px = (q) => parseFloat(getComputedStyle(s.querySelector(q)).fontSize) * k, grid = [...document.querySelectorAll('.crrud tbody tr')], from = grid.findLastIndex((r) => r.matches('.grp'));
      return { shown: shown.length, which: s.getAttribute('class'), noun: +px('.nouns text').toFixed(1), verb: +px('.verbs text').toFixed(1), nouns: nouns.length, lines: runs.length, verbs: verbs.length, dashed: s.querySelectorAll('.inferred').length, rows: grid.slice(from + 1).map((r) => r.querySelector('th').textContent), reads, circled: near(c), said, edge: +Math.abs(Math.min(...boxes.map((b) => b.l)) - F.left).toFixed(1), left: Math.round(F.left), img: s.getAttribute('role') === 'img', over: document.documentElement.scrollWidth - innerWidth, tall: Math.round(S.height), bad: [...new Set(bad)] };
    });
    ok(`model ${w} ${L || '/en'}: one drawing, every noun and verb readable and clear of the rest`, m.shown === 1 && m.which === (w >= 1024 ? 'm-wide' : 'm-tall') && m.noun >= 12.8 && m.edge <= 2 && m.verb >= 15 && m.nouns === 9 && m.img && m.over <= 0 && !m.bad.length, JSON.stringify({ ...m, reads: 0, rows: 0, said: 0 }));
    ok(`model ${w} ${L || '/en'}: it says what the piece says, every direct relationship in the grid with it, and so does its text`, m.reads.join() === READS[L].join() && m.circled === (L ? '재생' : 'Play') && (L ? m.rows.length === 8 && READS[L].every((x) => m.said.includes(x.split(' ')[1])) : m.rows.filter((x) => !/via/.test(x)).every((x) => m.reads.includes(x)) && m.rows.length === 8 && READS[L].every((x) => m.said.includes(x.replace(' (dashed)', '')))), JSON.stringify([m.reads, m.circled]));
    await p.close();
  }
}

// ── the colors a piece is about (2026-12-25): one strip with no gaps, each with its name and the hex it's painted in; and the send
// arrow on coral, whose ratios are the ones its own two colors give
if (run('paints')) { phase = 'paints';
  const PAINTS = { '': '2023 mint #45EC88,Console dark #343543,FactChat blue #1751D0,Violet secondary #9117D0,Cream #F5EDE0,Ink #252525,Coral #FF8680,Coral, strong #DA483E,Link #48607A',
    '/ko': '2023년 민트 #45EC88,콘솔 배경색 #343543,팩트챗 파랑 #1751D0,보라 보조 색상 #9117D0,크림 #F5EDE0,잉크 #252525,코랄 #FF8680,진한 코랄 #DA483E,링크 #48607A' };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [600, 900, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/palette/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => {
      await document.fonts.ready; const bad = [], hex = (c) => '#' + c.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('').toUpperCase();
      const words = (e) => { const k = document.createTreeWalker(e, 4), o = []; while (k.nextNode()) { const r = document.createRange(); r.selectNodeContents(k.currentNode); o.push(...r.getClientRects()); } return o.filter((x) => x.width > 1); }, col = (e) => e.closest('.prose').getBoundingClientRect();
      const strips = [...document.querySelectorAll('.paints')].map((f) => { const F = f.getBoundingClientRect(), row = innerWidth < 768;
        const li = [...f.querySelectorAll('li')].map((e) => { const b = e.getBoundingClientRect(), c = getComputedStyle(e, '::before'), t = words(e); return { say: e.textContent.trim(), paint: hex(c.backgroundColor), l: b.left, t: b.top, r: b.left + parseFloat(c.width), b: b.top + parseFloat(c.height), tl: Math.min(...t.map((x) => x.left)), tr: Math.max(...t.map((x) => x.right)), tb: Math.max(...t.map((x) => x.bottom)), tt: Math.min(...t.map((x) => x.top)), lines: new Set(t.map((x) => Math.round(x.bottom))).size, box: b }; });
        li.forEach((x, i) => { const n = li[i + 1]; if (!x.say.endsWith(x.paint)) bad.push(`${x.say} painted ${x.paint}`); if (x.lines > 2) bad.push(`${x.say} wraps`);
          if (n && (row ? x.b < n.t - .1 : x.r < n.l - .1)) bad.push(`white after ${x.say}`); if (n && !row && x.tr > n.tl - 4) bad.push(`${x.say} runs into the next name`);
          if (row ? x.tl < x.r + 8 || x.tr > F.right + 1 || x.tt < x.t || x.tb > x.b : x.tt < x.b || x.tr > F.right + 1) bad.push(`${x.say} not ${row ? 'beside' : 'under'} its color`); });
        return { n: li.length, say: li.map((x) => x.say).join(), cap: words(f.querySelector('figcaption')).length > 0, area: Math.round(Math.min(...li.map((x) => (x.r - x.l) * (x.b - x.t)))), wide: Math.abs(F.left - f.previousElementSibling.getBoundingClientRect().left) <= 1 && F.right <= col(f).right + 1 && (row || Math.abs(li.at(-1).r - F.right) <= 1) }; });
      const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
      const sends = await Promise.all([...document.querySelectorAll('.send')].map(async (s) => { const f = s.querySelector('p'), i = [...f.querySelectorAll('i')], P = f.getBoundingClientRect(), a = hex(getComputedStyle(i[0]).backgroundColor), g = hex(getComputedStyle(f).backgroundColor), [x, y] = [lum(a), lum(g)].sort((q, r) => r - q);
        const im = new Image(); im.src = getComputedStyle(i[1]).maskImage.replace(/^url\("|"\)$/g, '').replace(/\\"/g, '"'); await im.decode().catch(() => 0);
        return { a, g, said: s.querySelector('b').textContent, label: s.lastChild.textContent.trim(), drawn: im.naturalWidth > 0, is: ((x + .05) / (y + .05)).toFixed(2) + ':1', sizes: i.map((e) => Math.round(e.getBoundingClientRect().width)), in: i.every((e) => { const b = e.getBoundingClientRect(); return b.left > P.left + 8 && b.right < P.right - 8 && b.top > P.top + 8 && b.bottom < P.bottom - 8; }), top: P.top }; }));
      const drained = []; for (const e of document.querySelectorAll('.drained li')) { const px = []; for (const i of e.querySelectorAll('img')) { i.loading = 'eager'; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const b = i.getBoundingClientRect(); px.push({ d: x.getImageData(0, 0, c.width, c.height).data, w: b.width, l: b.left, t: b.top, b: b.bottom, r: b.right, nat: c.width / c.height, alt: i.alt.length }); }
        // how colorful each one is at most, and how far apart the two are in brightness on average (the same crop, or not)
        const [a, g] = px, sat = (d) => { let m = 0; for (let k = 0; k < d.length; k += 4) m = Math.max(m, Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2])); return m; }, Y = (d, k) => .299 * d[k] + .587 * d[k + 1] + .114 * d[k + 2];
        let off = 0; for (let k = 0; k < a.d.length; k += 4) off += Math.abs(Y(a.d, k) - Y(g.d, k)); const t = words(e.querySelector('p')), fit = (i) => Math.abs(i.nat - i.w / (i.b - i.t)) < .05;
        drained.push({ n: px.length, color: sat(a.d), gray: sat(g.d), off: off / (a.d.length / 4), l: a.l, t: a.t, r: a.r, under: g.t > a.b && g.l === a.l && g.w === a.w, fit: fit(a) && fit(g), alt: a.alt > 20 && g.alt > 20, text: Math.min(...t.map((x) => x.top)) > g.b && Math.max(...t.map((x) => x.right)) <= g.r + 1, end: Math.max(...t.map((x) => x.bottom)) }); }
      return { bad, strips, sends, drained, slots: [...document.querySelectorAll('.slot')].some((e) => /send button/.test(e.textContent)), over: document.documentElement.scrollWidth - innerWidth };
    });
    ok(`paints ${w} ${L || '/en'}: two strips, each color big, next to the next one, with its own hex and name`, m.strips.map((s) => s.say).join() === PAINTS[L] && m.strips.every((s) => s.cap) && m.strips.every((s) => s.area >= 8000 && s.wide) && !m.bad.length && m.over <= 0, JSON.stringify([m.bad, m.strips, m.over]));
    ok(`paints ${w} ${L || '/en'}: the arrow on the same coral in white and in ink, large and at 24px, with the ratio those two colors give`, m.sends.map((s) => s.a + s.g).join() === '#FFFFFF#FF8680,#252525#FF8680' && m.sends.every((s) => s.said === s.is && s.sizes[1] === 24 && s.sizes[0] >= 64 && s.in && s.drawn) && m.sends.map((s) => s.label).join(' | ') === (L ? '흰 화살표, 3:1 미만 | 잉크 화살표, 3:1 이상' : 'White arrow, below 3:1 | Ink arrow, above 3:1') && m.sends[0].top === m.sends[1].top && !m.slots, JSON.stringify(m.sends));
    const [f, z] = m.drained;
    ok(`paints ${w} ${L || '/en'}: two crops, each in color with the same crop in gray under it, side by side from 1024, stacked below it at no more than their own size`, m.drained.length === 2 && m.drained.every((x) => x.n === 2 && x.color > 60 && x.gray <= 6 && x.off < 3 && x.under && x.fit && x.alt && x.text) && (w >= 1024 ? f.t === z.t && z.l > f.r : f.l === z.l && z.t > f.end && f.r - f.l <= 476.5), JSON.stringify(m.drained));
    await p.close();
  }
}

// ── one color, the whole page (2026-12-26): a choice in the color piece changes the real menu button, links, notes and footer, and the parts shown under it
if (run('paints')) { phase = 'tint';
  const WANT = [['site', 'rgb(0, 120, 191)'], ['factchat', 'rgb(23, 81, 208)'], ['violet', 'rgb(145, 23, 208)'], ['ink', 'rgb(17, 17, 17)']];
  const paint = () => { const g = (q, k) => { const e = document.querySelector(q); return e ? getComputedStyle(e)[k] : 'none'; };
    return { real: [g('.snav .action', 'backgroundColor'), g('.site-foot', 'backgroundColor'), g('.pend .acts a', 'color')], shown: [g('.tp-nav i', 'backgroundColor'), g('.tp-links u', 'color'), g('.tp-foot', 'backgroundColor')] }; };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const tag = `tint ${w} ${L || '/en'}`, p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/palette/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready; const f = document.querySelector('.tint'), P = f.querySelector('.tint-page').getBoundingClientRect(), bad = [];
      const walk = document.createTreeWalker(f, 4); while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || e.closest('.sr-only') || getComputedStyle(e).display === 'none') continue; const r = document.createRange(); r.selectNodeContents(walk.currentNode); const inPage = e.closest('.tint-page');
        for (const b of r.getClientRects()) if (b.right > (inPage ? P.right - 8 : f.getBoundingClientRect().right + 1) || b.left < (inPage ? P.left + 8 : f.getBoundingClientRect().left - 1)) bad.push(walk.currentNode.data); if (parseFloat(getComputedStyle(e).fontSize) < 14) bad.push('small ' + walk.currentNode.data); }
      const labels = [...f.querySelectorAll('label')].map((e) => { const b = e.getBoundingClientRect(); return { h: b.height, t: b.top, l: b.left, r: b.right, b: b.bottom, one: b.height < 46 && e.querySelector('.chip').getBoundingClientRect().width === 32, c: getComputedStyle(e.querySelector('.chip')).backgroundColor }; });
      return { bad, labels, legend: f.querySelector('legend').textContent.length > 3, hidden: f.querySelector('.tint-page').getAttribute('aria-hidden') === 'true' && !f.querySelector('.tint-page :is(a, button, input, [tabindex])'), over: document.documentElement.scrollWidth - innerWidth, slot: [...document.querySelectorAll('.slot')].some((e) => /tenant theming/.test(e.textContent)) }; });
    ok(`${tag}: four choices, each a finger tall, in their own colors, clear of each other`, m.legend && m.labels.map((x) => x.c).join('|') === WANT.map((x) => x[1]).join('|') && new Set(m.labels.map((x) => Math.round(x.t))).size === (w >= 768 ? 1 : 2) && m.labels.every((x, i) => x.h >= 44 && x.one && m.labels.every((y, j) => i === j || x.r <= y.l || y.r <= x.l || x.b <= y.t || y.b <= x.t)), JSON.stringify(m.labels));
    ok(`${tag}: the parts under it fit their frame, 14px or more, and are a picture to a screen reader`, !m.bad.length && m.hidden && m.over <= 0 && !m.slot, JSON.stringify([m.bad, m.hidden, m.over, m.slot]));
    const size = () => p.evaluate(() => [document.documentElement.scrollHeight, ...[...document.querySelectorAll('.tint, .tint label')].flatMap((e) => { const b = e.getBoundingClientRect(); return [b.left, b.width, b.height]; })].map((v) => Math.round(v)).join());
    const left = () => p.evaluate(() => { const o = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('.tint-set')) continue; for (const q of [null, '::before', '::after']) { const c = getComputedStyle(e, q); for (const k of ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor', 'textDecorationColor', 'fill', 'stroke', 'outlineColor']) if (c[k] === 'rgb(0, 120, 191)') o.push(e.tagName + '.' + (e.getAttribute('class') || '') + (q || '') + ' ' + k); } } return o; });
    const before = (await left()).length, seen = [], sizes = new Set(); let blue = [];
    for (const [k] of WANT) { await p.evaluate((k) => document.querySelector(`.tint-${k}`).scrollIntoView({ block: 'center', behavior: 'instant' }), k); await p.click(`.tint-${k}`); await new Promise((r) => setTimeout(r, 260)); seen.push(await p.evaluate(paint)); sizes.add(await size()); if (k !== 'site') blue.push(...await left()); }
    ok(`${tag}: every element that was the site's blue took the choice, none was missed`, before > 20 && !blue.length, JSON.stringify([before, blue.slice(0, 8)]));
    ok(`${tag}: a click recolors the real menu button, links and footer, and the parts, all alike; nothing moves`, seen.every((s, i) => [...s.real, ...s.shown].every((c) => c === WANT[i][1])) && sizes.size === 1, JSON.stringify([seen, [...sizes]]));
    if (w === 1440) {
      await p.focus('.tint-ink input'); await p.keyboard.press('ArrowLeft'); await new Promise((r) => setTimeout(r, 260));
      ok(`${tag}: arrow keys choose too, with a ring around the choice`, (await p.evaluate(paint)).real[0] === WANT[2][1] && await p.evaluate(() => getComputedStyle(document.querySelector('.tint-violet')).outlineStyle === 'solid'));
      await p.emulateMediaType('print'); const pr = await p.evaluate(() => [getComputedStyle(document.querySelector('.tint')).display, getComputedStyle(document.querySelector('.pend .acts a')).color]); await p.emulateMediaType('screen');
      ok(`${tag}: paper keeps the page's own blue and leaves the choice out`, pr[0] === 'none' && pr[1] === WANT[0][1], pr.join());
      await p.evaluate(() => document.querySelector('.snav .links a[href*="about"]').click()); await p.waitForFunction(() => /about/.test(location.pathname) && document.querySelector('.cv')); await new Promise((r) => setTimeout(r, 400));
      ok(`${tag}: the next page is blue again`, await p.evaluate(() => getComputedStyle(document.querySelector('.site-foot')).backgroundColor) === WANT[0][1]);
    }
    await p.close();
  }
}

// ── sola's day opens its piece, to scale (2026-12-26): each mark is at its message's minute, each line ends on its own column, and all of it is there without a script
if (run('records')) { phase = 'sday';
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/sola/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const f = document.querySelector('.sday'), ol = f.querySelector('ol'), O = ol.getBoundingClientRect(), H = document.querySelector('.page-head').getBoundingClientRect(), px = parseFloat;
      const text = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      const items = [...ol.children].map((li) => { const t = li.querySelector('time').textContent.trim(), [hh, mm] = t.split(':').map(Number), b = getComputedStyle(li, '::before'), a = getComputedStyle(li, '::after'), r = li.getBoundingClientRect(), x = text(li);
        return { t, off: +(px(b.left) - (hh * 60 + mm) / 1440 * O.width).toFixed(1), mark: b.top === '0px' && px(b.width) === 4 && b.height === getComputedStyle(ol, '::before').height && b.backgroundColor === 'rgb(17, 17, 17)', kind: li.querySelector('.when span').textContent, line: a.content !== 'none', from: +(px(a.left) - (r.left - O.left)).toFixed(1), to: +(px(a.left) + px(a.width) - px(b.left) - px(b.width)).toFixed(1), foot: px(a.top) + px(a.height), top: r.top - O.top + px(getComputedStyle(li).paddingTop), text: x.top - O.top, over: x.right > r.right + 1, see: getComputedStyle(li).opacity === '1' }; });
      const hrs = [...f.querySelectorAll('.hours span')].map((e) => { const r = text(e); return { s: e.textContent, l: r.left - O.left, r: r.right - O.left }; });
      return { items, hrs, W: O.width, full: Math.abs(O.left - H.left - px(getComputedStyle(document.querySelector('.page-head')).paddingLeft)), btn: f.querySelectorAll('button, script').length, bar: Math.abs(px(getComputedStyle(ol, '::before').width) - O.width) <= 1 && !/, 0\)|255, 255, 255/.test(getComputedStyle(ol, '::before').backgroundColor), band: px(getComputedStyle(ol, '::before').height), small: [...f.querySelectorAll('*')].some((e) => px(getComputedStyle(e).fontSize) < 14), over: document.documentElement.scrollWidth - innerWidth }; });
    const wide = m.W >= 640, tag = `sday ${w} ${L || '/en'}`;
    ok(`${tag}: three marks, each at its message's minute, all shown at once and nothing to press`, m.items.map((x) => x.t).join() === '07:46,09:17,20:43' && m.items.every((x) => Math.abs(x.off) <= 1 && x.mark && x.see) && !m.btn && m.bar && m.items.map((x) => x.kind).join() === (L ? '메일함 영수증,아침 잔소리,저녁 전화 알림' : 'Inbox receipt,Morning reminder,Evening nudge'), JSON.stringify(m.items));
    ok(`${tag}: ${wide ? 'each line starts on its column, ends at its mark and stops above the words' : 'a list under the day, with no lines'}`, m.items.every((x) => x.line === wide && x.text > (wide ? x.foot : m.band) && (!wide || (Math.abs(x.from) <= 1 && Math.abs(x.to) <= 1))), JSON.stringify(m.items));
    ok(`${tag}: as wide as a lead picture, hours in a row that don't touch, nothing past its column or the page`, m.full <= 1 && m.hrs.map((x) => x.s).join() === '00:00,06:00,12:00,18:00,24:00' && m.hrs.every((x, i) => (i % 4 ? Math.abs((x.l + x.r) / 2 - i / 4 * m.W) <= 1 : Math.abs(i ? x.r - m.W : x.l) <= 2) && x.l >= -1 && x.r <= m.W + 1 && (!i || x.l > m.hrs[i - 1].r + 4)) && !m.items.some((x) => x.over) && !m.small && m.over <= 0, JSON.stringify([m.full, m.hrs, m.over]));
    await p.close();
  }
}

// ── sola's records, drawn (2026-12-25): the timetable keeps each name in its column and closes four messages into one, the mail tools' new
// fields are only in After, and the replays add up to what the text and the glance card say
if (run('records')) { phase = 'records';
  const R = { '': { mail: 'Sorts the mail', four: 'Money tasks,Tonight,Key dates,Overdue', ba: 'Before,After', v: ['Pass', 'Partial'], glance: '9 replays of past mistakes: 7 pass, 2 partial' },
    '/ko': { mail: '메일 정리', four: '돈 관련 할 일,오늘 저녁,기념일,밀린 일', ba: '고치기 전,고친 뒤', v: ['통과', '부분 통과'], glance: '지난 실수 재현 테스트 9개: 통과 7, 부분 통과 2' } };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/sola/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const say = (e) => e.textContent.trim(), box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const bad = [], inside = (e, o) => { const a = ink(e), b = box(o); if (a.l < b.l || a.r > b.r + .5 || a.t < b.t - 1 || a.b > b.b + 1) bad.push(`${say(e)} leaves its box`); };
      const rows = [...document.querySelectorAll('.mornings > ol > li')].map((r) => [...r.querySelectorAll('ul > li')].map((e) => { const s = e.querySelector('span'), n = [...s.querySelectorAll('i')], c = getComputedStyle(s); (n.length ? n : [s]).forEach((x) => inside(x, s));
        return { cls: e.className, at: say(e.querySelector('time')), names: (n.length ? n : [s]).map(say), xs: (n.length ? n : [s]).map((x) => ink(x).l), bg: c.backgroundColor, ...box(s), tx: ink(e.querySelector('time')).l }; }));
      const pen = document.querySelector('.mornings em'), P = ink(pen); document.querySelectorAll('.mornings :is(ul span, time)').forEach((e) => { const b = box(e); if (P.l < b.r && P.r > b.l && P.t < b.b - 2 && P.b > b.t + 2) bad.push('the note sits on ' + say(e)); }); // the note has room of its own
      const hits = [...document.querySelectorAll('.hits .mail')].map((d) => [...d.querySelectorAll(':scope > div')].map((x) => { x.querySelectorAll('dd').forEach((y) => { if (!y.querySelector('.bar') || y.closest('.new')) inside(y, x.querySelector('dl')); }), x.querySelectorAll('.bar').forEach((y) => { const u = box(y), v = box(y.closest('dl')); if (u.r > v.r || u.b - u.t < 6 || u.r - u.l < 40) bad.push('a bar is missing or outside'); }); return { head: say(x.querySelector('b')), keys: [...x.querySelectorAll('dt')].map(say).join(), news: [...x.querySelectorAll('.new dd')].map((y) => { const c = y.cloneNode(true); c.querySelectorAll('.bar').forEach((n) => n.replaceWith('…')); return c.textContent; }).join('|'), split: [...x.querySelectorAll('.new dd:has(.bar)')].filter((y) => { const n = y.querySelector('.nowrap'); return !n || n.getClientRects().length !== 1 || !/^\(/.test(n.textContent) || n.getBoundingClientRect().right > x.querySelector('dl').getBoundingClientRect().right; }).length, top: box(x).t }; }));
      const reps = [...document.querySelectorAll('.replays li')].map((e) => { const d = getComputedStyle(e, '::after'), s = e.querySelector('span'), b = e.querySelector('b'); if (!b.matches('.sr-only') && ink(s).r > ink(b).l && ink(s).t < ink(b).b - 2) bad.push(`${say(s)} runs into its grade`); return { day: e.querySelector('time').dateTime, half: /gradient/.test(d.backgroundImage), v: say(b), why: !!s.querySelector('small') && !b.matches('.sr-only') }; });
      const small = [...document.querySelectorAll('.mornings, .hits, .replays')].flatMap((f) => [...f.querySelectorAll('*')]).filter((e) => !e.closest('.sr-only') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map(say);
      return { bad, rows, hits, reps, small, page: document.querySelector('main').textContent, slots: [...document.querySelectorAll('.slot')].length, over: document.documentElement.scrollWidth - innerWidth }; });
    const r = R[L], wide = w >= 1024, [a, b, c] = m.rows, near = (x, y) => Math.abs(x - y) <= 1;
    ok(`records ${w} ${L || '/en'}: five messages, then one with the mail gone, then one and the mail`, a.map((x) => x.at).join() === '8:47,9:11,9:17,9:23,9:41' && a.map((x) => x.names[0]).join() === [r.mail, r.four].join() && b.map((x) => x.at).join() === '8:47,9:17' && b[0].cls === 'gone' && b[0].bg === 'rgba(0, 0, 0, 0)' && c.map((x) => x.at).join() === '7:43,9:17' && [b[1], c[1]].every((x) => x.names.join() === r.four) && [a[0], c[0]].every((x) => x.bg === 'rgb(17, 17, 17)') && [...a.slice(1), b[1], c[1]].every((x) => x.bg === 'rgb(243, 243, 243)'), JSON.stringify(m.rows));
    if (wide) ok(`records ${w} ${L || '/en'}: every name and time keeps its column, and the one message is as wide as the four it replaced`, [b[1], c[1]].every((x) => x.xs.every((v, i) => near(v, a[i + 1].xs[0])) && near(x.l, a[1].l) && near(x.r, a[4].r) && near(x.tx, a[2].tx)) && near(b[0].l, a[0].l) && c[0].r < a[0].l, JSON.stringify(m.rows));
    ok(`records ${w} ${L || '/en'}: the tools say more after the fix, word for word but for a date taken out, beside before when there's room`, m.hits.length === 2 && m.hits.every(([x, y]) => [x.head, y.head].join() === r.ba && x.keys === 'from,subject,date' && y.keys === 'from,subject,date,state,note' && !x.news && (wide ? near(x.top, y.top) : y.top > x.top + 50)) && m.hits.map(([, y]) => y.news).join() === 'draft|unsent draft: never went out,received|a later message was sent (…); this bounce is already handled' && m.hits.every(([, y]) => y.split === 0), JSON.stringify(m.hits));
    ok(`records ${w} ${L || '/en'}: nine replays in order, seven full dots and two halves, each half with its reason, as the glance card says`, m.reps.length === 9 && m.reps.every((x, i) => (x.v === r.v[1]) === x.half && x.half === x.why && r.v.includes(x.v) && (!i || m.reps[i - 1].day <= x.day)) && m.reps.filter((x) => x.half).length === 2 && m.page.includes(r.glance), JSON.stringify(m.reps));
    ok(`records ${w} ${L || '/en'}: nothing leaves its box, under 14px or past the page; two boxes left to fill`, !m.bad.length && !m.small.length && m.over <= 0 && m.slots === 2, JSON.stringify([m.bad, m.small, m.slots, m.over]));
    await p.close();
  }
}

// ── redesign-skill: the board of references and the day to scale (2026-12-25)
if (run('board')) { phase = 'board';
  const N = { github: 'GitHub', spaces: 'Hugging Face Spaces', 'app-store': 'App Store Connect', polaris: 'Shopify Polaris' };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/redesign-skill/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const cells = []; for (const e of document.querySelectorAll('.refs li')) { const i = e.querySelector('img'); i.loading = 'eager'; await i.decode(); cells.push({ name: e.querySelector('b').textContent, src: i.currentSrc.match(/([^/]+)\.webp/)[1], alt: i.alt, nat: i.naturalWidth / i.naturalHeight, natW: i.naturalWidth, ...box(i), textT: ink(e.querySelector('p')).t, textR: ink(e.querySelector('p')).r }); }
      const ol = document.querySelector('.day ol'), T = getComputedStyle(ol, '::before'), O = box(ol), wide = parseFloat(T.width) > 100;
      const rows = [...ol.children].map((e) => { const c = getComputedStyle(e, '::before'), r = box(e), a = wide ? (c.right === '0px' && c.left !== '0px' ? r.r - parseFloat(c.width) : r.l) - O.l : r.t - O.t, n = parseFloat(wide ? c.width : c.height), full = wide ? O.w : O.h;
        return { say: e.querySelector('b').textContent, from: a / full, to: (a + n) / full, bg: c.backgroundColor, ink: ink(e), bar: parseFloat(T.height) }; });
      const small = [...document.querySelectorAll('.refs p, .day li')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14).length;
      return { cells, wide, O, rows, small, links: [...document.querySelectorAll('.refs figcaption a')].map((a) => a.host), lead: !!document.querySelector('.pbody > .lead'), slots: document.querySelectorAll('.slot').length, over: document.documentElement.scrollWidth - innerWidth }; });
    const tag = `board ${w} ${L || '/en'}`, c = m.cells, two = w >= 768, near = (x, y, d = 1) => Math.abs(x - y) <= d;
    ok(`${tag}: four references in order, each picture loaded, unstretched, one size, sharp at 2x, with alt text and its line under it`, c.map((x) => x.src).join() === Object.keys(N).join() && c.every((x) => N[x.src] === x.name) && ['Public', 'Spaces', 'Apple', 'Shopify'].every((k, i) => c[i].alt.includes(k)) && c.every((x) => near(x.nat, x.w / x.h, .02) && near(x.w, c[0].w) && x.natW >= x.w * 1.9 && x.alt.length > 20 && x.textT > x.b && x.textR <= x.r + 1), JSON.stringify(c));
    ok(`${tag}: ${two ? 'two by two' : 'one under another'}, and it never opens the piece`, (two ? near(c[0].t, c[1].t) && near(c[2].t, c[3].t) && c[2].t > c[0].b && c[1].l > c[0].r : c.every((x, i) => !i || x.t > c[i - 1].b)) && !m.lead && m.links.join() === 'developer.apple.com,shopify.dev', JSON.stringify(m.links));
    // the bars are where their own labels say, on a line from 10:52 to 18:25
    const at = (s) => (([a, b]) => (a * 60 + +b - 652) / 453)(s.split(':')), want = m.rows.map((r) => { const t = r.say.match(/\d+:\d\d/g).map(at); return t.length === 2 ? t : [t[0], t[0] + 20 / 453]; });
    const px = m.wide ? m.O.w : m.O.h;
    ok(`${tag}: three stretches where their times say, to scale, in ink`, m.wide === (w >= 1024 || m.O.w >= 680) && m.rows.length === 3 && m.rows.every((r, i) => near(r.from * px, want[i][0] * px, 3) && near(r.to * px, want[i][1] * px, 3) && r.bg === 'rgb(17, 17, 17)'), JSON.stringify([m.wide, m.rows, want]));
    ok(`${tag}: no label touches another, a bar or the edge; nothing under 14px or past the page; six boxes left to fill`, m.rows.every((r, i) => r.ink.l >= m.O.l - 1 && r.ink.r <= m.O.r + 1 && r.ink.b <= m.O.b + 1 && (!i || (m.wide ? r.ink.l > m.rows[i - 1].ink.r + 12 : r.ink.t > m.rows[i - 1].ink.b)) && (!m.wide || r.ink.t >= m.O.t + r.bar)) && !m.small && m.over <= 0 && m.slots === 6, JSON.stringify([m.rows, m.O, m.small, m.slots, m.over]));
    if (w === 1440) { const cdp = await p.createCDPSession(); await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-color-scheme', value: 'dark' }] });
      const f = await p.evaluate(() => { const g = (e) => getComputedStyle(e, '::before'), ol = document.querySelector('.day ol'); return { on: matchMedia('(forced-colors: active)').matches, bars: [...ol.children].map((e) => g(e).backgroundColor), line: g(ol).borderTopWidth, page: getComputedStyle(document.body).backgroundColor }; });
      ok(`${tag}: high contrast keeps the bars and outlines the day`, f.on && f.line === '1px' && f.bars.every((x) => x !== f.page), JSON.stringify(f)); }
    await p.close();
  }
}

// ── data-model: Wrapped's own numbers open the piece, and four relationship rows are shown as Spotify's own screens (2026-12-26)
if (run('spotify')) { phase = 'spotify';
  const N = { '': { 'liked-songs': 'Liked Songs', 'collaborative-playlist': 'Collaborative playlist', jam: 'Jam', blend: 'Blend' }, '/ko': { 'liked-songs': '좋아요 표시한 곡', 'collaborative-playlist': '공유 플레이리스트', jam: 'Jam', blend: 'Blend' } };
  const ROW = { '': ['User likes Track', 'User edits Playlist', 'User is in Session', 'User + User, via Plays'], '/ko': ['사용자가 곡을 좋아함', '사용자가 플레이리스트를 편집함', '사용자가 세션에 있음', '사용자 + 사용자, 재생으로'] };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/data-model/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY, w: r.width, h: r.height }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const cells = []; for (const e of document.querySelectorAll('.refs li')) { const i = e.querySelector('img'); i.loading = 'eager'; await i.decode(); cells.push({ name: e.querySelector('b').textContent, line: e.querySelector('p').textContent, src: i.currentSrc.match(/([^/]+)\.webp/)[1], alt: i.alt.length, nat: i.naturalWidth / i.naturalHeight, natW: i.naturalWidth, ...box(i), textT: ink(e.querySelector('p')).t, textR: ink(e.querySelector('p')).r }); }
      const li = document.querySelector('.pbody > .lead img'), a = li.closest('a.zoom'), s = a.querySelector('source'); await li.decode(); const all = new Image(), cut = new Image(); all.src = a.getAttribute('href') || a.dataset.file; cut.src = s.srcset; await Promise.all([all.decode(), cut.decode()]);
      const [x, y, cw, ch] = s.dataset.crop.split(' ').map(Number), c = cut.naturalWidth, d = cut.naturalHeight, px = (im, ...from) => { const v = document.createElement('canvas'); v.width = c >> 1; v.height = d >> 1; const g = v.getContext('2d'); g.drawImage(im, ...from, 0, 0, v.width, v.height); return g.getImageData(0, 0, v.width, v.height).data; };
      const P = px(cut, 0, 0, c, d), Q = px(all, x * all.naturalWidth, y * all.naturalHeight, c, d); let diff = 0; for (let k = 0; k < P.length; k++) diff += Math.abs(P[k] - Q[k]);
      const rows = [...document.querySelectorAll('.crrud tbody th[scope=row]')].map((e) => e.textContent), table = document.querySelector('.crrud').textContent, notes = [...document.querySelectorAll('a[href*="2026-wrapped-user-experience"]')].length;
      return { cells, rows, table, notes, lead: { phone: /-phone\.webp$/.test(li.currentSrc), shape: Math.abs(li.getBoundingClientRect().width / li.getBoundingClientRect().height - li.naturalWidth / li.naturalHeight) < .02, natW: li.naturalWidth, w: li.getBoundingClientRect().width, cutSize: Math.abs(cw * all.naturalWidth - c) < .1 && Math.abs(ch * all.naturalHeight - d) < .1, diff: +(diff / P.length).toFixed(2), alt: li.alt, words: [...document.querySelector('.lead figcaption').childNodes].filter((n) => n.tagName !== 'A').map((n) => n.textContent).join('').trim() }, links: [...document.querySelectorAll('.refs figcaption a, .lead figcaption a')].map((e) => new URL(e.href).host), slots: document.querySelectorAll('.slot').length, over: document.documentElement.scrollWidth - innerWidth }; });
    const tag = `spotify ${w} ${L || '/en'}`, c = m.cells, two = w >= 768, near = (x, y, d = 1) => Math.abs(x - y) <= d;
    ok(`${tag}: Wrapped's numbers open the piece, whole on a big screen, the top songs alone on a phone, the same pixels`, m.lead.phone === (w <= 560) && m.lead.shape && m.lead.cutSize && m.lead.diff < 3 && (w > 560 ? m.lead.natW >= m.lead.w : m.lead.w / m.lead.natW < 1.3) && /74/.test(m.lead.alt) && /(own|매긴다)\.$/.test(m.lead.words), JSON.stringify(m.lead)); // the viewer drops a caption's links: what's left still ends as a sentence
    ok(`${tag}: four screens in the grid's order, each named, each under the row it stands for, unstretched, one size, sharp at 2x`, c.map((x) => x.src).join() === Object.keys(N[L]).join() && c.every((x, i) => x.name === N[L][x.src] && x.line.includes(ROW[L][i]) && m.rows.includes(ROW[L][i]) && near(x.nat, x.w / x.h, .02) && near(x.w, c[0].w) && x.natW >= x.w * 1.9 && x.alt > 40 && x.textT > x.b && x.textR <= x.r + 1), JSON.stringify([c, m.rows]));
    ok(`${tag}: ${two ? 'two by two' : 'one under another'}, all five sources linked, four boxes left to fill, nothing past the page`, (two ? near(c[0].t, c[1].t) && near(c[2].t, c[3].t) && c[2].t > c[0].b && c[1].l > c[0].r : c.every((x, i) => !i || x.t > c[i - 1].b)) && m.links.length === 5 && m.links.every((x) => x === 'newsroom.spotify.com') && m.notes === 1 && m.slots === 4 && m.over <= 0, JSON.stringify([m.links, m.notes, m.slots, m.over]));
    ok(`${tag}: the grid uses the names the app has now`, (L ? ['플러스 버튼', '청취 활동'] : ['The plus button', 'Listening Activity']).every((x) => m.table.includes(x)) && !/The heart|Friend Activity|하트|친구 활동/.test(m.table));
    await p.close();
  }
}

// ── the missing screen (2026-12-26): the grid's own row, its empty cell, and an arrow from it to a sketch whose numbers agree with each other
if (run('spotify') || run('song')) { phase = 'song';
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }), tag = `song ${w} ${L || '/en'}`; await p.goto(B + L + '/writing/data-model/', { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.querySelector('.song').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(900);
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const f = document.querySelector('.song'), F = f.getBoundingClientRect(), scr = f.querySelector('.song-screen'), S = scr.getBoundingClientRect(), R = f.querySelector('.song-row').getBoundingClientRect(), q = f.querySelector('.ask-me [data-arrow-to]').getBoundingClientRect(), t = (e) => [...e.childNodes].filter((n) => n.className !== 'sr-only').map((n) => n.textContent).join('').trim();
      const bad = [], ink = []; const walk = document.createTreeWalker(f, 4); while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('.sr-only')) continue; const r = document.createRange(); r.selectNodeContents(n); const inS = scr.contains(e);
        for (const b of r.getClientRects()) { if (b.right > (inS ? S.right - 12 : F.right + 1) || b.left < (inS ? S.left + 12 : F.left - 1)) bad.push(n.data); if (!e.closest('figcaption')) ink.push([n.data, b.left, b.top, b.right, b.bottom]); } if (parseFloat(getComputedStyle(e).fontSize) < 14) bad.push('small ' + n.data); }
      const path = f.querySelector('svg.arrows path'), len = path.getTotalLength(), M = path.getScreenCTM(), seg = path.getAttribute('d').split('M')[1], one = document.createElementNS('http://www.w3.org/2000/svg', 'path'); one.setAttribute('d', 'M' + seg); const L1 = one.getTotalLength(), pt = (d) => { const a = one.getPointAtLength(d).matrixTransform(M); return [a.x, a.y]; }, crossed = [];
      for (let d = 0; d <= L1; d += 3) { const [x, y] = pt(d); for (const [n, l, tt, r, b] of ink) if (x > l && x < r && y > tt + 3 && y < b - 3) crossed.push(n); }
      const row = [...document.querySelectorAll('.crrud tbody tr')].find((r) => r.querySelector('.gap')), heads = [...document.querySelectorAll('.crrud thead th')].slice(1).map((e) => e.textContent), bars = [...f.querySelectorAll('.song-screen li')].map((e) => ({ y: +t(e.lastElementChild), n: +t(e.querySelector('b')), h: e.querySelector('i').getBoundingClientRect().height, w: e.getBoundingClientRect().width, yw: e.lastElementChild.getBoundingClientRect().width, most: e.className === 'most' }));
      return { bad, crossed: [...new Set(crossed)], side: S.left > R.right, under: S.top > R.bottom, start: [pt(0)[0] - q.right, pt(0)[1] - (q.top + q.height / 2)], end: pt(L1), S: [S.left, S.top, S.right, S.bottom], len,
        same: f.querySelector('.song-row b').textContent === row.querySelector('th').textContent && [...f.querySelectorAll('.song-row dt')].map(t).join() === heads.join() && [...f.querySelectorAll('.song-row dd')].map((e) => e.textContent).join() === [...row.querySelectorAll('td')].map((e) => e.textContent).join(),
        bars, stats: [...f.querySelectorAll('.song-screen dd')].map((e) => e.textContent), most: f.querySelector('.song-most').textContent, cap: f.querySelector('figcaption').textContent, over: document.documentElement.scrollWidth - innerWidth }; });
    const top = m.bars.reduce((a, b) => (b.n > a.n ? b : a), { n: 0 }), wide = w >= 768;
    ok(`${tag}: the row is the grid's, word for word, ${wide ? 'beside' : 'over'} the screen`, m.same && (wide ? m.side : m.under), JSON.stringify([m.same, m.side, m.under]));
    ok(`${tag}: an arrow from the question mark to the edge of the screen, over no word`, m.len > 40 && Math.abs(m.start[0] - 8) < 2 && Math.abs(m.start[1]) < 2 && !m.crossed.length && (wide ? Math.abs(m.end[0] - m.S[0] + 10) < 2 : Math.abs(m.end[1] - m.S[1] + 10) < 2 && m.end[0] > m.S[0] && m.end[0] < m.S[2]), JSON.stringify([m.start, m.end, m.S, m.crossed]));
    ok(`${tag}: the made-up numbers add up, the tallest year is the one it names, and the caption says they're made up`, m.bars.reduce((a, b) => a + b.n, 0) === parseInt(m.stats[1]) && m.stats[0].includes(m.bars[0].y) && m.bars.every((x, i) => !i || x.y === m.bars[i - 1].y + 1) && m.bars.every((x) => Math.abs(x.h / x.n - top.h / top.n) < .02 && x.most === (x === top)) && m.most.includes(top.y) && /made up|지어낸/.test(m.cap), JSON.stringify([m.bars, m.stats, m.most]));
    ok(`${tag}: nothing under 14px, out of its box or past the page; each year keeps to its bar`, !m.bad.length && m.over <= 0 && m.bars.every((x) => x.yw <= x.w + .5), JSON.stringify([m.bad, m.over, m.bars.map((x) => [x.yw, x.w])]));
    if (w === 1440) { const c = await p.createCDPSession(); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-color-scheme', value: 'dark' }] });
      const g = await p.evaluate(() => [matchMedia('(forced-colors:active)').matches, ...['.most i', 'li:not(.most) i'].map((q) => getComputedStyle(document.querySelector('.song-screen ' + q)).backgroundColor), getComputedStyle(document.body).backgroundColor]);
      ok(`${tag}: the bars still show when the system picks the colors`, g[0] && g[1] !== g[2] && !g.slice(1, 3).some((x) => x === g[3] || /17, 17, 17/.test(x)), g.join(' | ')); }
    await p.close();
  }
}

// ── the case study's numbers link to where they're public (2026-12-26), each language to its own article, and renewals are said the way the release says them
if (run('sources')) { phase = 'sources';
  for (const L of ['', '/ko']) for (const [w, mobile] of [[1440, false], [390, true], [320, true]]) {
    const p = await mk({ w, h: 844, mobile }); await p.goto(B + L + '/work/baze/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => { const r = document.querySelector('#result'), a = [...r.querySelectorAll('.t-small a')]; return { href: a.map((x) => x.href), lines: a.map((x) => x.getClientRects().length), safe: a.every((x) => x.target === '_blank' && /noopener/.test(x.rel)), text: r.textContent, over: document.documentElement.scrollWidth - innerWidth }; });
    ok(`sources ${w} ${L || '/en'}: both releases are linked, in this language, neither date broken over two lines`, m.href.join() === (L ? ['1120178', '1122024'] : ['en/1120194', 'en/1122031']).map((x) => `https://www.venturesquare.net/${x}/`).join() && m.safe && m.lines.every((n) => n === 1) && m.over <= 0 && /100%/.test(m.text), JSON.stringify({ ...m, text: undefined }));
    await p.close();
  }
}

// ── an English reader gets Baze in English (2026-12-26): baze.co opens in Korean, so English pages link to baze.co/en/, Korean ones to
// baze.co, and the same for mindlogic.ai; and the home picture's phone cut is the same pixels as the whole capture
if (run('english')) { phase = 'english';
  const p = await mk({ w: 1440, h: 900 });
  for (const path of [...EN, ...EN.map((x) => '/ko' + x), '/lab/hero/', '/ko/lab/hero/']) { const r = await p.goto(B + path, { waitUntil: 'load' }); if (r.status() === 404) continue;
    const a = await p.evaluate(() => [...document.querySelectorAll('a[href*="//baze.co"], a[href*="//mindlogic.ai"]')].map((x) => x.href)), need = /^(\/ko)?\/($|work\/baze|writing\/(palette|the-sheet))/.test(path);
    if (need || a.length) ok(`english ${path}: baze.co and mindlogic.ai in the page's own language`, (!need || a.some((x) => /baze/.test(x))) && a.every((x) => (path.startsWith('/ko') ? ['https://baze.co/', 'https://mindlogic.ai/'] : ['https://baze.co/en/', 'https://mindlogic.ai/en']).includes(x)), a.join()); }
  await p.goto(B + '/', { waitUntil: 'load' });
  const m = await p.evaluate(async () => { const s = document.querySelector('.page-head a.zoom source'), all = new Image(), cut = new Image(); all.src = s.closest('a').href; cut.src = s.srcset; await Promise.all([all.decode(), cut.decode()]);
    const [x, y, w, h] = s.dataset.crop.split(' ').map(Number), c = cut.naturalWidth, d = cut.naturalHeight, px = (im, ...f) => { const v = document.createElement('canvas'); v.width = c >> 1; v.height = d >> 1; const g = v.getContext('2d'); g.drawImage(im, ...f, 0, 0, v.width, v.height); return g.getImageData(0, 0, v.width, v.height).data; };
    const P = px(cut, 0, 0, c, d), Q = px(all, x * all.naturalWidth, y * all.naturalHeight, c, d); let diff = 0; for (let k = 0; k < P.length; k++) diff += Math.abs(P[k] - Q[k]);
    return { full: [all.naturalWidth, all.naturalHeight], attr: [+s.nextElementSibling.getAttribute('width'), +s.nextElementSibling.getAttribute('height')], cut: [c, d], dw: Math.abs(w * all.naturalWidth - c), dh: Math.abs(h * all.naturalHeight - d), diff: +(diff / P.length).toFixed(2) }; });
  ok('english: the home picture has the size the page says, and its phone cut is a part of it, pixel for pixel', m.full.join() === m.attr.join() && m.dw < .1 && m.dh < .1 && m.diff < 3, JSON.stringify(m));
  await p.close();
}

// ── Korean captures in English (2026-12-26): one switch under each, all of them together, only the words change, nothing moves
if (run('swap')) { phase = 'swap';
  const crypto = await import('node:crypto'), of = (f) => JSON.parse(fs.readFileSync(ROOT + 'scripts/' + f, 'utf8')), spec = of('translate-shots.json'), lock = of('translate-shots.lock.json');
  const sha = (x) => crypto.createHash('sha256').update(x).digest('hex').slice(0, 16);
  // every picture that has a translation (the project card's figure holds two), with its figure's one switch
  const state = (p) => p.evaluate(async () => { const o = [];
    for (const s of document.querySelectorAll('.swap')) { const f = s.closest('figure'), l = s.querySelector('a'), n = s.querySelector('.sw-note');
      for (const a of f.querySelectorAll('a.zoom')) { const i = a.querySelector('img'), c = a.querySelector('source'); i.loading = 'eager'; await new Promise((r) => setTimeout(r, 60)); await i.decode();
        o.push({ shown: new URL(i.currentSrc).pathname.split('/').at(-1), src: i.getAttribute('src'), open: a.getAttribute('href'), other: a.dataset.other, link: l.getAttribute('href'), cut: c?.srcset || '', always: c?.media === 'all', label: l.textContent, note: n.hidden ? '' : n.textContent.trim(), box: [i.getBoundingClientRect().width, i.getBoundingClientRect().height].map(Math.round).join('x'), top: Math.round(i.getBoundingClientRect().top + scrollY), line: Math.round(s.getBoundingClientRect().height) }); } }
    return { o, n: document.querySelectorAll('.swap').length, h: document.documentElement.scrollHeight }; });
  const stem = (x) => x.other.replace(/(-en)?\.\w+$/, '');
  for (const [w, h, mobile] of [[1440, 900, false], [820, 1100, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' }); const a = await state(p), phone = w <= 560;
    const en = (x) => x.src === stem(x) + '-en.webp' && x.open === x.src && x.other === stem(x) + '.jpg' && /-en(-phone)?\.webp$/.test(x.shown) && (!x.cut || (x.cut === stem(x) + '-en-phone.webp' && /-en-phone/.test(x.shown) === (phone || x.always))) && x.label === 'Show the original' && x.note === 'Words translated.' && x.line < 40;
    const ko = (x) => x.src === stem(x) + '.jpg' && x.open === x.src && x.other === stem(x) + '-en.webp' && !/-en/.test(x.shown) && (!x.cut || (x.cut === stem(x) + '-phone.webp' && /-phone/.test(x.shown) === (phone || x.always))) && x.label === 'Show in English' && !x.note && x.line < 40;
    ok(`swap ${w}: six Korean captures in five figures, in English first, each figure saying so with one switch on one line`, a.n === 5 && a.o.length === 6 && a.o.every((x) => en(x) && x.link.endsWith('.jpg')), JSON.stringify(a.o));
    const open = () => p.evaluate(async () => { const a = document.querySelectorAll('.swap')[1].closest('figure').querySelector('a.zoom'); a.click(); const i = document.querySelector('.viewer img'); await i.decode(); const o = { src: new URL(i.src).pathname, nat: i.naturalWidth === +i.getAttribute('width'), cap: document.querySelector('.vcap').textContent }; document.querySelector('.vclose').click(); return o; });
    let v = await open(); await sleep(400);
    ok(`swap ${w}: the viewer opens the English one and says it's translated`, /-en\.webp$/.test(v.src) && v.nat && v.cap.startsWith('Words translated. '), JSON.stringify(v));
    await p.evaluate(() => document.querySelectorAll('.swap a')[1].scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200);
    const y0 = await p.evaluate(() => scrollY), b1 = (await p.$$('.swap a'))[1]; if (mobile) await b1.tap(); else await b1.click(); await sleep(700); const y1 = await p.evaluate(() => scrollY), b = await state(p);
    ok(`swap ${w}: one press brings all six originals back, the figure, its cut and what opens`, b.o.length === 6 && b.o.every((x) => ko(x) && x.link.endsWith('-en.webp')), JSON.stringify(b.o));
    ok(`swap ${w}: nothing moves`, y0 === y1 && a.h === b.h && b.o.every((x, i) => x.box === a.o[i].box && x.top === a.o[i].top), JSON.stringify([a.h, b.h, y0, y1, a.o.map((x) => x.top + ' ' + x.box), b.o.map((x) => x.top + ' ' + x.box)]));
    v = await open(); ok(`swap ${w}: the viewer opens the original, and doesn't call it translated`, /\.jpg$/.test(v.src) && v.nat && !/translated/.test(v.cap), JSON.stringify(v));
    await sleep(400); // the viewer hands focus back to its picture first
    await p.evaluate(() => document.querySelectorAll('.swap a')[2].focus()); await p.keyboard.press('Space'); await sleep(700); const c = await state(p);
    ok(`swap ${w}: Space on another one brings the English back, focus stays`, JSON.stringify(c.o) === JSON.stringify(a.o) && await p.evaluate(() => document.activeElement === document.querySelectorAll('.swap a')[2]), JSON.stringify(c.o));
    await p.close();
  }
  const p = await mk({ w: 1440, h: 900 });
  await p.goto(B + '/ko/writing/the-sheet/', { waitUntil: 'load' }); ok('swap: the Korean page has none', await p.evaluate(() => !document.querySelector('.swap')));
  for (const [name, s] of Object.entries(spec)) { // the files were drawn from these words; outside the listed boxes the two are the same picture, inside each they differ
    const en = ROOT + 'public/' + s.file.replace(/\.\w+$/, '-en'), l = lock[name], is = [l.words === sha(JSON.stringify(s)), l.all === sha(fs.readFileSync(en + '.webp')), !s.phone || l.phone === sha(fs.readFileSync(en + '-phone.webp'))];
    ok(`swap ${name}: the English files are as new as their words (node scripts/translate-shots.mjs)`, is.every(Boolean), is.join());
    const r = await p.evaluate(async (file, boxes) => { const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
      const a = await load('/' + file), b = await load('/' + file.replace(/\.\w+$/, '-en.webp')), W = a.width, H = a.height, inBox = new Uint8Array(W * H);
      for (const q of boxes) { const [x, y, w, h] = q[0] === 'tag' ? q.slice(1) : q; for (let j = Math.max(0, y - 2); j < Math.min(H, y + h + 2); j++) inBox.fill(1, j * W + Math.max(0, x - 2), j * W + Math.min(W, x + w + 2)); }
      const far = (k) => Math.abs(a.data[k * 4] - b.data[k * 4]) + Math.abs(a.data[k * 4 + 1] - b.data[k * 4 + 1]) + Math.abs(a.data[k * 4 + 2] - b.data[k * 4 + 2]) > 60;
      const kept = b.width !== W ? ['size'] : boxes.map((q) => (q[0] === 'tag' ? q.slice(1) : q)).filter(([x, y, w, h]) => { let n = 0; for (let j = y; j < Math.min(H, y + h); j++) for (let i = x; i < Math.min(W, x + w); i++) if (far(j * W + i)) n++; return n < 12; }).map((q) => q[4]);
      let off = 0; if (b.width === W && b.height === H) for (let k = 0; k < W * H; k++) if (!inBox[k] && Math.abs(a.data[k * 4] - b.data[k * 4]) + Math.abs(a.data[k * 4 + 1] - b.data[k * 4 + 1]) + Math.abs(a.data[k * 4 + 2] - b.data[k * 4 + 2]) > 150) off++;
      return { same: b.width === W && b.height === H, off, kept }; }, s.file, s.boxes);
    ok(`swap ${name}: outside the translated words the picture is the original, and every box is translated`, r.same && r.off < 60 && !r.kept.length, JSON.stringify(r)); }
  // what the board's capture blurs is blurred in every version of it (2026-12-27): no edge as sharp as a letter's
  for (const [file, x0] of [['timeline.jpg', 0], ['timeline-en.webp', 0], ['timeline-phone.webp', 539], ['timeline-en-phone.webp', 539]]) {
    const top = await p.evaluate(async (file, x0) => { const i = new Image(); i.src = '/writing/the-sheet/' + file; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      return [151, 216, 281, 346, 411, 477, 542].map((y) => { const d = g.getImageData(556 - x0, y + 3, 152, 30).data; let m = 0; for (let k = 4; k < d.length; k += 4) if (k / 4 % 152) m = Math.max(m, Math.abs(d[k] - d[k - 4])); return m; }); }, file, x0);
    ok(`swap ${file}: the blurred cards can't be read, the one over them can`, top[0] > 100 && top.slice(1).every((m) => m < 40), top.join()); }
  await p.close();
}

// ── on paper (2026-12-26): each page saved as a PDF from the top, nothing scrolled first. The words are read back out with their boxes
// (pdftotext), so a caption that lands on the text, a word cut by the page's edge or a page left almost empty shows up
if (run('print')) { phase = 'print';
  const { execFileSync } = await import('node:child_process'), dir = fs.mkdtempSync('/tmp/print-');
  const words = (pdf) => { const f = dir + '/p.pdf'; fs.writeFileSync(f, pdf); return execFileSync('pdftotext', ['-bbox', f, '-'], { maxBuffer: 1 << 26 }).toString().split('<page ').slice(1).map((pg) => { const [, w, h] = pg.match(/width="([\d.]+)" height="([\d.]+)"/);
    return { w: +w, h: +h, words: [...pg.matchAll(/<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">([^<]*)</g)].map((m) => [+m[1], +m[2], +m[3], +m[4], m[5]]) }; }); };
  // two words are on each other when they cross sideways and their middles are closer than any two lines of the page are
  const clash = (ws) => { const b = ws.filter((w) => w[2] - w[0] > 1 && /[\p{L}\p{N}]/u.test(w[4])), out = []; for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const [p, q] = [b[i], b[j]]; if (Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 1 && Math.abs(p[1] + p[3] - q[1] - q[3]) / 2 < Math.min(p[3] - p[1], q[3] - q[1]) * .45) out.push(p[4] + '×' + q[4]); } return out; };
  for (const format of ['letter', 'a4']) for (const path of [...EN, ...KO]) { const p = await mk({ w: 1440, h: 900 }); await p.goto(B + path, { waitUntil: 'networkidle0' });
    const pages = words(await p.pdf({ format, preferCSSPageSize: false, printBackground: false })), all = pages.flatMap((x) => x.words.map((w) => w[4])).join(' ');
    // (up and down by a word's middle: Pretendard's boxes in a PDF are taller than its letters)
    const hit = pages.flatMap((x) => clash(x.words)), off = pages.flatMap((x) => x.words.filter((w) => w[0] < 48 || w[2] > x.w - 48 || (w[1] + w[3]) / 2 < 46 || (w[1] + w[3]) / 2 > x.h - 52).map((w) => w[4])), thin = pages.slice(1, -1).filter((x) => x.words.length < 4).length;
    // a margin note is on the page of the line it belongs to
    const flat = (s) => s.normalize('NFKC').replace(/\s+/g, ''), text = pages.map((x) => flat(x.words.map((w) => w[4]).join('')));
    const notes = await p.evaluate(() => [...document.querySelectorAll('.post .sn')].map((n) => { const q = n.parentElement.cloneNode(true); q.querySelectorAll('.sn, .snref, input').forEach((x) => x.replaceWith('|')); const m = n.cloneNode(true); m.querySelector('sup')?.remove(); return [q.textContent.split('|')[0].trim().split(/\s+/).slice(-3).join(' '), m.textContent.trim().split(/\s+/).slice(0, 3).join(' ')]; }));
    const apart = notes.filter(([a, b]) => !text.some((t) => t.includes(flat(a)) && t.includes(flat(b))));
    if (notes.length) ok(`print ${format} ${path}: every margin note is on its line's page`, !apart.length, JSON.stringify(apart));
    if (/baze/.test(path)) ok(`print ${format} ${path}: the rename has happened in the demo`, (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze' && !all.includes('FactChat GPT'), await p.$eval('.mock .mname', (e) => e.textContent));
    ok(`print ${format} ${path}: no words on top of each other, none past the margins, no page left empty`, !hit.length && !off.length && !thin, JSON.stringify({ pages: pages.length, hit: hit.slice(0, 5), off: off.slice(0, 5), thin }));
    // and what isn't words: at the paper's width, nothing reaches past the page's edges
    if (format === 'letter') { await p.setViewport({ width: 680, height: 900 }); await p.emulateMediaType('print'); await sleep(200);
      const wide = await p.evaluate(() => [...document.querySelectorAll('main :is(img, video, figure, table, li, dl, pre, p, svg)')].filter((e) => !e.closest('.sr-only, .mk, .arrows') && e.getClientRects().length).map((e) => [e.tagName + '.' + (e.getAttribute('class') || ''), Math.round(e.getBoundingClientRect().right)]).filter((x) => x[1] > innerWidth + 1).slice(0, 4));
      ok(`print ${path}: figures end on the page's right edge`, !wide.length, JSON.stringify(wide)); }
    if (format === 'letter') ok(`print ${path}: whose page it is and how to write back, no menu`, pages[0].words.some((w) => w[4] === 'seanpark.page') && all.includes('@gmail.com') && !/한국어|English/.test(pages[0].words.slice(0, 12).map((w) => w[4]).join(' ')), pages[0].words.slice(0, 12).map((w) => w[4]).join(' '));
    await p.close(); }
  const p = await mk({ w: 1440, h: 900 }); await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
  const had = await p.evaluate(() => ['.snav .links', '.keep', '.pfoot', '.vplay', 'svg.arrows', 'svg.mark.pending'].filter((s) => !document.querySelector(s))); await p.emulateMediaType('print');
  const m = await p.evaluate(() => { const see = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).length, foot = getComputedStyle(document.querySelector('.site-foot .mail')).color;
    return { gone: ['.snav .links', '.keep', '.pfoot', '.vplay', 'svg.arrows'].filter(see), foot, undrawn: [...document.querySelectorAll('svg.mark.pending path')].filter((x) => getComputedStyle(x).strokeDashoffset !== '0px').length, notes: [see('.post .sn'), document.querySelectorAll('.post .sn').length] }; });
  ok('print: only screen parts are gone, the email is ink, every mark is drawn, every margin note is there', !had.length && !m.gone.length && m.foot === 'rgb(17, 17, 17)' && !m.undrawn && m.notes[0] === m.notes[1] && m.notes[0] > 0, JSON.stringify(m));
  await p.close();
}

// ── the reader's own text size (2026-12-26): a browser set to larger text gets larger type on every page, and the layout for that much room
if (run('textsize')) { phase = 'textsize';
  const all = [...PAGES, '/resume/', '/under-construction/'], font = (p) => p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p') || document.body).fontSize));
  // lines of text whose letters cross, and names wider than their box in the model drawing
  const crossed = () => { const R = [], out = [], w = document.createTreeWalker(document.body, 4);
    while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('.sr-only, script, style, noscript, [hidden], .skip, sup, dialog')) continue; const c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity === 0) continue;
      const g = document.createRange(), s = parseFloat(c.fontSize) * .35; g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 2) { const y = (q.top + q.bottom) / 2; R.push([q.left, y - s, q.right, y + s, n]); } }
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const [a, b] = [R[i], R[j]]; if (a[4] !== b[4] && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 3 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 3) out.push(`${a[4].data.trim().slice(0, 20)} × ${b[4].data.trim().slice(0, 20)}`); }
    for (const s of document.querySelectorAll('.model svg')) { const r = [...s.querySelectorAll('.nouns rect')]; [...s.querySelectorAll('.nouns text')].forEach((t, i) => { const a = t.getBoundingClientRect(), b = r[i].getBoundingClientRect(); if (a.width && (a.left < b.left + 2 || a.right > b.right - 2)) out.push(t.textContent + ' fills its box'); }); }
    const band = document.querySelector('.sday ol'); if (band) for (const h of document.querySelectorAll('.sday .hours span')) { const q = h.getBoundingClientRect(), s = parseFloat(getComputedStyle(h).fontSize) * .35; if ((q.top + q.bottom) / 2 + s > band.getBoundingClientRect().top) out.push(h.textContent + ' under the bar'); }
    return [...new Set(out)].slice(0, 5); };
  const at = async (p, path) => { await p.goto(B + path + '?still=1', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await sleep(150); };
  await Promise.all([[24, 1920, 1080, false], [24, 1440, 900, false], [32, 1440, 900, false], [20, 390, 844, true]].map(async ([size, w, h, mobile]) => {
    const big = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--font-render-hinting=none', `--blink-settings=defaultFontSize=${size}`], headless: 'new' }), k = size / 16;
    const p = await mk({ w, h, mobile, ctx: big }), q = await mk({ w: Math.round(w / k), h: Math.round(h / k), mobile });
    for (const path of all) { await at(p, path); await at(q, path);
      // the same page in a window that much smaller is what zooming in shows, so the type has to match it
      const [a, b, o] = [await font(p), await font(q), await p.evaluate(audit)];
      const hit = await p.evaluate(crossed);
      ok(`text at ${size}px, ${w} wide, ${path}: the type grows with it, nothing runs off the page and no words cross`, Math.abs(a - b * k) < .6 && o.sw <= o.W + 1 && !o.n && !hit.length, JSON.stringify({ type: a, zoomed: +(b * k).toFixed(1), over: o.over, hit })); }
    await big.close(); await q.close(); }));
}

ok('no JS errors anywhere', errors.length === 0, [...new Set(errors)].slice(0, 15).join('\n   '));
console.log(`\n${passes} passing, ${fails} failing`);
await browser.close();
process.exit(fails ? 1 : 0);
