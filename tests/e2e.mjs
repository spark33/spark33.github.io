// End-to-end checks for the site, both languages (2026-10-26). Run via the bot's offload job (CI): build with a
// throwaway preview key (PREVIEW_HASH = sha256('testkey')), serve dist/ on :4321, then: H=<that hash> node tests/e2e.mjs
// (needs puppeteer-core and Chrome at /usr/bin/google-chrome). See tests/run.sh.
import puppeteer from 'puppeteer-core';
const B = 'http://localhost:4321', H = process.env.H;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'], headless: 'new' });
let fails = 0;
const ok = (name, cond, extra = '') => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); };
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
const EN = ['/', '/work/baze/', '/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/attention/', '/writing/sparkle/', '/writing/data-model/', '/writing/chemistry/', '/writing/sola/', '/writing/this-site/'];
const KO = EN.map((p) => '/ko' + p);
const PAGES = [...EN, ...KO, '/404.html'];
const audit = () => {
  const W = document.documentElement.clientWidth, out = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.sr-only,svg,.grain,.card,.loader,[hidden]')) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!r.width || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    if (cs.position === 'fixed' && el.classList.contains('grain')) continue;
    if (r.right > W + 1 || r.left < -1) {
      // skip things inside a horizontally scrolling box
      let a = el.parentElement, scroller = false; while (a) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scroller = true; break; } a = a.parentElement; }
      if (!scroller) out.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} [${Math.round(r.left)},${Math.round(r.right)}] "${(el.textContent || '').trim().slice(0, 30)}"`);
    }
  }
  return { sw: document.documentElement.scrollWidth, W, over: out.slice(0, 6), n: out.length };
};

// ── 1. every page, at four sizes, light + dark: overflow, errors, screenshots
for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true]]) {
  for (const theme of ['light', 'dark']) {
    const p = await mk({ w, h, mobile, theme });
    for (const path of PAGES) {
      await p.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(400);
      const a = await p.evaluate(audit);
      ok(`layout ${w} ${theme} ${path}: no horizontal overflow`, a.sw <= a.W + 1 && a.n === 0, `sw=${a.sw} W=${a.W} ${a.over.join(' | ')}`);
      if (theme === 'light' || w === 390) await p.screenshot({ path: `../out/shots/${w}-${theme}-${path.replace(/\W+/g, '_') || 'home'}.png`, fullPage: true });
      const vis = await p.evaluate(() => getComputedStyle(document.body).visibility);
      ok(`gate ${w} ${theme} ${path}: page visible with key`, vis === 'visible');
    }
    await p.close();
  }
}

// ── 2. content widths on phones (grids that keep their desktop columns squeeze text)
{
  const p = await mk({ w: 390, h: 844, mobile: true });
  for (const [path, sel] of [['/writing/attention/', '.post .dek'], ['/writing/attention/', '.post h1'], ['/work/baze/', '.cs .body p'], ['/writing/attention/', '.more .livel'], ['/', '.colophon p'], ['/', '.colophon .dm'], ['/work/baze/', '.summary']]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const wd = await p.$eval(sel, (e) => Math.round(e.getBoundingClientRect().width));
    ok(`phone ${path} ${sel} uses the width`, wd >= 300, `width=${wd}`);
  }
  // rail bar on phones: sticky, shows the section, no email
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('#work').scrollIntoView({ behavior: 'instant' })); await sleep(500);
  const bar = await p.evaluate(() => { const r = document.querySelector('.rail').getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), txt: document.querySelector('#where').textContent }; });
  ok('phone: rail bar sticks to the top', bar.top === 0, JSON.stringify(bar));
  ok('phone: rail bar shows the section', /worked/.test(bar.txt), bar.txt);
  const hy = await p.evaluate(() => Math.round(document.querySelector('#work').getBoundingClientRect().top));
  ok('phone: #work heading not hidden under the bar', hy >= bar.h - 2, `heading top=${hy} bar=${bar.h}`);
  await p.close();
}

// ── 2b. mid widths: post text column
{
  const p = await mk({ w: 1024, h: 768 });
  await p.goto(B + '/writing/sola/', { waitUntil: 'networkidle0' });
  const wd = await p.$eval('.post .dek', (e) => Math.round(e.getBoundingClientRect().width));
  ok('1024: post text column is readable', wd >= 480, 'width=' + wd);
  await sleep(800);
  ok('post: the rail starts empty (the breadcrumb is in the page)', await p.$eval('#where', (e) => e.textContent.trim()) === '');
  ok('post: breadcrumb Sean Park / Writing above the title', await p.$eval('.crumbs', (e) => e.textContent.replace(/\s+/g, ' ').trim()) === 'Sean Park/Writing');
  ok('post: no TL;DR on the page (the dek says it)', !(await p.$('.post .tldr')));
  await p.evaluate(() => document.querySelector('.post .prose h2').scrollIntoView({ behavior: 'instant' })); await sleep(900);
  const op = await p.evaluate(() => [...document.querySelectorAll('#where .w')].map((w) => getComputedStyle(w).opacity + ' ' + w.className + ' ' + w.textContent));
  ok('rail: the piece title rolls in once you are reading, fully visible', op.length === 1 && op[0].startsWith('1 ') && !/min read|Piece/.test(op[0]), JSON.stringify(op));
  await p.close();
}

// ── 2b1. the piece's title in the rail (2026-11-30): at most three lines, clear of the contents under it, EN + KO
for (const w of [1440, 1920]) for (const path of ['/writing/palette/', '/ko/writing/palette/']) {
  const p = await mk({ w, h: 900 });
  await p.goto(B + path, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.post .prose h2').scrollIntoView({ behavior: 'instant' })); await sleep(900);
  const r = await p.evaluate(() => { const b = document.querySelector('#where .w b'), li = document.querySelector('#outline li'); if (!b || !li) return null;
    const br = b.getBoundingClientRect(), lr = li.getBoundingClientRect(); return { lines: Math.round(br.height / parseFloat(getComputedStyle(b).lineHeight)), gap: Math.round(lr.top - br.bottom) }; });
  ok(`rail ${w} ${path}: the piece's title fits in three lines, clear of the contents`, !!r && r.lines <= 3 && r.gap >= 4, JSON.stringify(r));
  await p.close();
}

// ── 2b1b. the rail on a piece (2026-12-01, Sean): no "% read", and the email and 한 / EN sit at the foot of the screen
for (const path of ['/writing/the-sheet/', '/ko/writing/palette/', '/writing/data-model/', '/ko/writing/sola/']) {
  const p = await mk({ w: 1440, h: 900 });
  await p.goto(B + path, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.post .prose h2').scrollIntoView({ behavior: 'instant' })); await sleep(900);
  const r = await p.evaluate(() => { const b = document.querySelector('.rail .bottom').getBoundingClientRect(), rail = document.querySelector('.rail').getBoundingClientRect();
    return { pct: !!document.querySelector('#pct'), read: /% read|% 읽음/.test(document.querySelector('.rail').textContent), railH: Math.round(rail.height), foot: Math.round(innerHeight - b.bottom) }; });
  ok(`rail ${path}: no % read, full height, email and 한 / EN at the foot`, !r.pct && !r.read && r.railH === 900 && r.foot === 32, JSON.stringify(r));
  await p.close();
}

// ── 2b2. wide screens: the facts and the margin notes use the right-hand column
for (const w of [1200, 1440]) {
  const p = await mk({ w, h: 900 });
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
  const g = await p.evaluate(() => { const r = (s) => document.querySelector(s)?.getBoundingClientRect(); const d = r('.post .dek'), m = r('.post .meta'), f = r('.prose figure.dd'), main = document.querySelector('main').getBoundingClientRect();
    return { dekR: Math.round(d.right), metaL: Math.round(m.left), metaR: Math.round(m.right), metaTop: Math.round(m.top - d.top), mainR: Math.round(main.right) }; });
  ok(`${w}: the piece's facts sit in the margin beside the dek`, g.metaL >= g.dekR && g.metaR <= g.mainR && g.metaTop < 40, JSON.stringify(g));
  const sn = await p.evaluate(() => { const n = document.querySelector('.sn'), pr = document.querySelector('.post .prose').getBoundingClientRect(); if (!n) return null; const r = n.getBoundingClientRect(); return { l: Math.round(r.left), w: Math.round(r.width), pr: Math.round(pr.right), vis: getComputedStyle(n).display }; });
  const gl = await p.evaluate(() => { const g = document.querySelector('.post .glance'), d = document.querySelector('.post .dek'); if (!g) return null; const r = g.getBoundingClientRect(), dr = d.getBoundingClientRect(), a = document.querySelector('.post .atg').getBoundingClientRect(), nx = document.querySelector('.post .phead').nextElementSibling.getBoundingClientRect();
    return { l: Math.round(a.left), r: Math.round(a.right), dekL: Math.round(dr.left), dekB: Math.round(dr.bottom), top: Math.round(a.top), atgB: Math.round(a.bottom), nextT: Math.round(nx.top), rows: g.querySelectorAll('dt').length, links: document.querySelectorAll('.post .keyl a').length }; });
  ok(`${w}: at a glance sits in the text column right under the dek, with its links`, !!gl && Math.abs(gl.l - gl.dekL) <= 1 && gl.r <= gl.dekL + 641 && gl.top > gl.dekB && gl.atgB < gl.nextT && gl.rows >= 3 && gl.links >= 1, JSON.stringify(gl));
  ok(`${w}: margin notes sit in the margin`, !!sn && (sn.vis !== 'none' && sn.l >= sn.pr && sn.w >= 180), JSON.stringify(sn));
  await p.close();
}

// ── 2b2b. the facts block (lens, date, reading time) hangs into the margin: it must clear the first margin note and not push the text down.
// The at-a-glance box is part of the header, in the text column under the dek, above the first paragraph or demo
{
  const p = await mk({ w: 1440, h: 900 });
  for (const path of ['/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/sola/', '/writing/data-model/', '/ko/writing/the-sheet/', '/ko/writing/palette/', '/ko/writing/sola/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const g = await p.evaluate(() => { const m = document.querySelector('.post .meta'), last = [...m.children].at(-1).getBoundingClientRect(), d = document.querySelector('.post .dek').getBoundingClientRect(), nx = document.querySelector('.post .phead').nextElementSibling, pr = nx.getBoundingClientRect(), sn = document.querySelector('.sn'), a = document.querySelector('.post .atg')?.getBoundingClientRect(), hb = a ? a.bottom : d.bottom;
      return { metaB: Math.round(last.bottom), metaL: Math.round(m.getBoundingClientRect().left), snT: sn ? Math.round(sn.getBoundingClientRect().top) : null, gap: Math.round(pr.top - hb), wide: nx.matches('.wide'), nextT: Math.round(pr.top), atg: a ? { l: Math.round(a.left), r: Math.round(a.right), t: Math.round(a.top), b: Math.round(a.bottom), dekL: Math.round(d.left), dekB: Math.round(d.bottom) } : null }; });
    ok(`1440 ${path}: facts clear the first margin note`, g.snT === null || g.snT > g.metaB + 16, JSON.stringify(g));
    ok(`1440 ${path}: what follows starts right under the header`, g.gap < 120, JSON.stringify(g));
    ok(`1440 ${path}: facts never run into a full-width demo`, !g.wide || g.metaB < g.nextT, JSON.stringify(g));
    if (g.atg) ok(`1440 ${path}: at a glance is in the text column under the dek, above what follows, clear of the margin facts`, Math.abs(g.atg.l - g.atg.dekL) <= 1 && g.atg.r <= g.metaL && g.atg.t > g.atg.dekB && g.atg.b < g.nextT, JSON.stringify(g));
    // the box is one object: its own (darker) paper under an ink rule, opening with the piece's figure, set larger than the facts
    const c = await p.evaluate(() => { const a = document.querySelector('.post .atg'); if (!a) return null; const cs = getComputedStyle(a), f = a.querySelector('.fig b'), dd = a.querySelector('dd');
      return { bg: cs.backgroundColor, page: getComputedStyle(document.documentElement).backgroundColor, rule: cs.borderTopWidth, fig: f ? parseFloat(getComputedStyle(f).fontSize) : 0, dd: parseFloat(getComputedStyle(dd).fontSize), ital: getComputedStyle(a.querySelector('dt')).fontStyle, lang: a.closest('[lang]').lang }; });
    if (c) ok(`1440 ${path}: at a glance is a card of its own, led by the piece's figure`, c.bg !== c.page && !/rgba\(0, 0, 0, 0\)/.test(c.bg) && c.rule === '2px' && c.fig >= c.dd * 1.8 && (c.lang === 'ko' ? c.ital === 'normal' : c.ital === 'italic'), JSON.stringify(c));
  }
  await p.close();
}
{
  const p = await mk({ w: 390, h: 844 });
  for (const path of ['/writing/sola/', '/writing/the-sheet/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const g = await p.evaluate(() => { const r = (s) => document.querySelector(s)?.getBoundingClientRect(), d = r('.post .dek'), m = r('.post .meta'), a = r('.post .atg'), nx = document.querySelector('.post .phead').nextElementSibling.getBoundingClientRect(), g = document.querySelector('.post .glance');
      return a ? { l: Math.round(a.left), dekL: Math.round(d.left), t: Math.round(a.top), metaB: Math.round(m.bottom), b: Math.round(a.bottom), nextT: Math.round(nx.top), rows: g ? g.querySelectorAll('dt').length : 0, sw: document.documentElement.scrollWidth } : null; });
    ok(`390 ${path}: at a glance stacks under the dek and the facts, above what follows`, !!g && Math.abs(g.l - g.dekL) <= 1 && g.t > g.metaB && g.b < g.nextT && g.rows >= 3 && g.sw <= 390, JSON.stringify(g));
  }
  await p.close();
}

// ── 2b2c. the margin lines up with the text (2026-11-30): the facts line's first baseline on the dek's, each note's first
// baseline on its reference line's, a diagram's caption ending on the diagram's bottom edge, and nothing in the margin running
// past the block it belongs to. A figure that spans text and margin has its caption under it, on the text edge. Baselines come
// from glyph boxes (a glyph's box ends d·font-size under its baseline; d is measured on the dek with a zero-size probe).
for (const w of [1440, 1920]) {
  const p = await mk({ w, h: 900 });
  for (const path of ['/writing/the-sheet/', '/writing/palette/', '/writing/redesign-skill/', '/writing/sola/', '/writing/data-model/', '/ko/writing/the-sheet/', '/ko/writing/palette/', '/ko/writing/redesign-skill/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const a = await p.evaluate(() => {
      const chars = (root) => { const t = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; let n; while ((n = t.nextNode())) for (let i = 0; i < n.data.length; i++) if (n.data[i].trim()) out.push([n, i]); return out; };
      const box = ([n, i]) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); };
      const fs = ([n]) => parseFloat(getComputedStyle(n.parentElement).fontSize);
      const dek = document.querySelector('.post .dek'), pr = document.createElement('span'); pr.style.cssText = 'display:inline-block;width:0;height:0'; dek.prepend(pr);
      const c0 = chars(dek)[0], d = (box(c0).bottom - pr.getBoundingClientRect().bottom) / fs(c0); pr.remove();
      const base = (c) => box(c).bottom - d * fs(c), r1 = (x) => Math.round(x * 10) / 10;
      const side = document.querySelector('.pside'), meta = side.querySelector('.meta p'), out = { d: r1(d), meta: r1(base(chars(meta)[0]) - base(chars(dek)[0])), metaPast: Math.round(side.getBoundingClientRect().bottom - dek.getBoundingClientRect().bottom), notes: [], caps: [], wide: [] };
      document.querySelectorAll('.prose .sn').forEach((sn) => {
        const ref = sn.previousElementSibling?.previousElementSibling, blk = sn.parentElement, before = chars(blk).filter(([n]) => ref.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING).pop(), first = chars(sn).find(([n]) => !n.parentElement.closest('sup'));
        // a note can't start while the note above it in the same paragraph is still there: then it waits for the next line
        const prev = [...blk.querySelectorAll(':scope>.sn')].filter((x) => x !== sn && x.compareDocumentPosition(sn) & Node.DOCUMENT_POSITION_FOLLOWING).pop(), lh = parseFloat(getComputedStyle(blk).lineHeight);
        const o = base(first) - base(before), pushed = !!prev && prev.getBoundingClientRect().bottom > box(before).top + 4 && Math.abs(o - Math.round(o / lh) * lh) <= 2;
        out.notes.push([r1(pushed ? 0 : o), Math.round(sn.getBoundingClientRect().bottom - blk.getBoundingClientRect().bottom), pushed]);
      });
      const tl = document.querySelector('.prose').getBoundingClientRect().left;
      document.querySelectorAll('.prose figure, .lead figure').forEach((f) => {
        const c = f.querySelector(':scope>figcaption'); if (!c) return; const fr = f.getBoundingClientRect(), cr = c.getBoundingClientRect();
        if (cr.left >= fr.right - 1) out.caps.push([r1(base(chars(c).pop()) - fr.bottom), cr.top >= fr.top - 1]);
        else out.wide.push(r1(cr.left - tl));
      });
      return out;
    });
    const bad = (xs) => xs.filter((x) => Math.abs(x) > 2);
    ok(`margin ${w} ${path}: the facts line sits on the dek's first line, and ends beside the dek`, Math.abs(a.meta) <= 2 && a.metaPast <= 0, JSON.stringify(a));
    ok(`margin ${w} ${path}: each note sits on its reference line and ends within its paragraph`, a.notes.every(([o, past]) => Math.abs(o) <= 2 && past <= 0), JSON.stringify(a.notes));
    ok(`margin ${w} ${path}: a diagram's caption ends on its bottom edge, and starts below its top`, a.caps.every(([o, inside]) => Math.abs(o) <= 2 && inside), JSON.stringify(a.caps));
    ok(`margin ${w} ${path}: a full-width figure's caption is under it, on the text edge`, bad(a.wide).length === 0, JSON.stringify(a.wide));
  }
  await p.close();
}
// ── 2b2d. the lead picture: the frontmatter's lead (or the first picture) opens the page, and isn't repeated in the body;
// a piece without a picture (or one that opens with its live demo) has none
{
  const p = await mk({ w: 1440, h: 900 });
  for (const [path, src] of [['/writing/the-sheet/', 'timeline.jpg'], ['/ko/writing/the-sheet/', 'timeline.jpg'], ['/writing/palette/', 'baze-co.jpg'], ['/writing/data-model/', null], ['/writing/redesign-skill/', null], ['/writing/sola/', null]]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const l = await p.evaluate((src) => { const lead = document.querySelector('.post .lead'), card = document.querySelector('.post .atg'), pr = document.querySelector('.post .prose');
      return { lead: !!lead, has: !!lead && !!src && !!lead.querySelector(`img[src*="${src}"]`), dup: !!src && !!pr.querySelector(`img[src*="${src}"]`), order: lead ? !!(card.compareDocumentPosition(lead) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(lead.compareDocumentPosition(pr) & Node.DOCUMENT_POSITION_FOLLOWING) : null, w: lead ? Math.round(lead.querySelector('figure').getBoundingClientRect().width) : 0 }; }, src);
    ok(`lead ${path}: ${src ? 'opens with ' + src + ' across the page, after the card, not repeated' : 'no lead picture'}`, src ? l.has && !l.dup && l.order && l.w > 900 : !l.lead, JSON.stringify(l));
  }
  await p.close();
}

// ── 2b3. big screens: posts widen the margin, the text column stays 640 and the block stays centred
{
  const p = await mk({ w: 1920, h: 1080 });
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
  const g = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const rail = r('.rail'), pr = r('.post .prose > p'), m = r('.post .meta'), f = r('.prose figure.flow');
    return { railL: Math.round(rail.left), textW: Math.round(pr.width), metaW: Math.round(m.width), figR: Math.round(f.right), sw: document.documentElement.scrollWidth }; });
  ok('1920: text column stays 640, margin grows, figures span it', g.textW === 640 && g.metaW >= 380 && g.figR - g.railL > 1300 && g.sw === 1920, JSON.stringify(g));
  const c = await p.evaluate(() => ({ railR: Math.round(document.querySelector('.rail').getBoundingClientRect().right), postL: Math.round(document.querySelector('.post').getBoundingClientRect().left), figR: Math.round(document.querySelector('.prose figure.flow').getBoundingClientRect().right) }));
  ok('1920: the block stays centred in the space beside the rail', Math.abs((c.postL - c.railR) - (1920 - c.figR)) < 20, JSON.stringify(c));
  await p.close();
}

// ── 2c. no layout jump when the live time fills in
{
  const p = await mk();
  await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(1500);
  const cls = await p.evaluate(() => window.__cls);
  ok('home: layout shift on load is tiny (CLS < 0.02)', cls < 0.02, 'CLS=' + cls.toFixed(4));
  ok('home: Seoul time filled', /\d/.test(await p.$eval('[data-seoul-now]', (e) => e.textContent)));
  await p.close();
}

// ── 3. styles that must apply
{
  const p = await mk();
  await p.goto(B + '/writing/sola/', { waitUntil: 'networkidle0' });
  const m = await p.$eval('.medium', (e) => getComputedStyle(e).paddingTop);
  ok('specimen frame (.medium) is styled', m === '24px', m); // --s-24 since the spacing tokens (2026-11-23)
  await p.close();
}

// ── 4. soft navigation: no reloads, state carried, scripts re-init, back/forward
{ phase = 'nav';
  const p = await mk(); let loads = 0; p.on('load', () => loads++);
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(500); loads = 0;
  await p.evaluate(() => (window.__m = 1));
  const alive = async () => (await p.evaluate(() => window.__m)) === 1;
  await p.evaluate(() => document.querySelector('table.index a[href="/work/baze/"]').click()); await sleep(900);
  ok('nav home→case', p.url().endsWith('/work/baze/') && await alive());
  await p.goBack(); await sleep(900);
  ok('browser Back → home, content matches', new URL(p.url()).pathname === '/' && !!(await p.$('.livel')) && await alive());
  await p.goForward(); await sleep(900);
  ok('browser Forward → case, content matches', !!(await p.$('.cs h1')) && await alive());
  await p.evaluate(() => document.querySelector('.cs .argued a').click()); await sleep(900);
  ok('case → linked piece', /\/writing\//.test(p.url()));
  // post → next post → "← Writing" must land on the writing list, not the previous post
  await p.evaluate(() => document.querySelector('.more .livel a').click()); await sleep(900);
  const before = p.url();
  await p.evaluate(() => document.querySelector('a.back').click()); await sleep(1200);
  ok('"← Writing" after post→post goes to /#writing', new URL(p.url()).pathname === '/' && p.url().endsWith('#writing'), `${before} → ${p.url()}`);
  // home → post → "← Writing" goes back and restores scroll
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(300);
  await p.mouse.move(700, 400); for (let i = 0; i < 4; i++) { await p.mouse.wheel({ deltaY: 120 }); await sleep(120); } await sleep(600);
  const y0 = await p.evaluate(() => scrollY);
  await p.evaluate(() => document.querySelector('.livel a').click()); await sleep(900);
  await p.mouse.move(40, 600);
  await p.evaluate(() => document.querySelector('a.back').click()); await sleep(1200);
  const y1 = await p.evaluate(() => scrollY);
  ok('"← Writing" after home→post restores scroll', new URL(p.url()).pathname === '/' && Math.abs(y1 - y0) < 60, `y0=${y0} y1=${y1}`);
  // in-post toc link: same-page hash
  await p.evaluate(() => document.querySelector('.livel a[href="/writing/the-sheet/"]').click()); await sleep(900);
  await p.evaluate(() => document.querySelectorAll('#outline a')[1].click()); await sleep(1200);
  const tocY = await p.evaluate(() => Math.round(document.getElementById(decodeURIComponent(location.hash.slice(1))).getBoundingClientRect().top));
  ok('toc link scrolls to its heading', tocY >= 0 && tocY < 140, 'top=' + tocY);
  await sleep(500);
  ok('toc highlights the section you clicked', await p.evaluate(() => document.querySelectorAll('#outline a')[1].hasAttribute('aria-current')));
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(300);
  ok('contents: nothing marked before the first section', await p.evaluate(() => document.querySelectorAll('#outline a[aria-current]').length === 0));
  await p.evaluate(() => document.querySelectorAll('.prose h2[id]')[0].scrollIntoView({ behavior: 'instant' })); await sleep(400);
  ok('contents: scrolling to a section marks it (only it)', await p.evaluate(() => document.querySelectorAll('#outline a')[0].hasAttribute('aria-current') && document.querySelectorAll('#outline a[aria-current]').length === 1));
  ok('no full reloads during all of the above', loads === 0, 'loads=' + loads);
  // the case study rail line + 404 rail
  await p.close();
}

// ── 5. theme
{ phase = 'theme';
  const p = await mk({ theme: 'light' });
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  await p.click('#moon'); await sleep(800);
  const t = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, bar: [...document.querySelectorAll('meta[name=theme-color]')].map((m) => m.content) }));
  ok('theme toggles to dark', t.t === 'dark');
  ok('browser bar colour follows the theme', t.bar.every((c) => c === '#12110f'), JSON.stringify(t.bar));
  await p.evaluate(() => document.querySelector('.livel a').click()); await sleep(900);
  const t2 = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, bar: [...document.querySelectorAll('meta[name=theme-color]')].map((m) => m.content) }));
  ok('theme + bar colour survive navigation', t2.t === 'dark' && t2.bar.every((c) => c === '#12110f'), JSON.stringify(t2));
  await p.reload({ waitUntil: 'networkidle0' });
  ok('theme survives a reload', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
  await p.close();
}

// ── 6. copy button, hover cards, keyboard
{ phase = 'cards';
  const p = await mk();
  const ctx = browser.defaultBrowserContext(); await ctx.overridePermissions(B, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const btn = '.rail button.copy';
  const label = await p.$eval(btn, (e) => e.textContent);
  await p.click(btn); await sleep(200); await p.click(btn); await sleep(1800);
  ok('copy: label comes back after a double click', (await p.$eval(btn, (e) => e.textContent)) === label, await p.$eval(btn, (e) => e.textContent));
  // hover cards
  for (const sel of ['.lede a[data-card="mindlogic"]', '.lede a[data-card="baze"]', 'table.index a[data-card="mongodb"]', 'table.index a[data-card="deloitte"]', '.rail .me', '#moon']) {
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(150);
    await p.mouse.move(2, 2); await sleep(400);
    await p.hover(sel); await sleep(700);
    const c = await p.evaluate(() => { const c = document.querySelector('#card'); const r = c.getBoundingClientRect(); return { on: c.classList.contains('on'), t: c.textContent.trim().slice(0, 50), inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
    ok(`card on ${sel}`, c.on && c.t.length > 3 && c.inView, JSON.stringify(c));
  }
  await p.mouse.move(2, 2); await sleep(500);
  ok('card closes when the pointer leaves', !(await p.evaluate(() => document.querySelector('#card').classList.contains('on'))));
  // (the writing card and its reading moons hung off the hello's writing link, cut 2026-12-06 with that link)
  await p.evaluate(() => document.querySelector('.rail button.copy').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.hover('.rail button.copy'); await sleep(700);
  const em = await p.evaluate(() => document.querySelector('#card').textContent);
  ok('cards: the email card says what time it is in Seoul', /in Seoul, (so|and)/.test(em), em.slice(0, 120));
  await p.mouse.move(2, 2); await sleep(400);
  // keyboard: tab order shows focus and the note card; Escape closes
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const seen = [];
  for (let i = 0; i < 14; i++) {
    await p.keyboard.press('Tab'); await sleep(120);
    seen.push(await p.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${a.tagName}${a.id ? '#' + a.id : ''}:${(a.textContent || '').trim().slice(0, 14)}:${cs.outlineStyle !== 'none' ? 'ring' : 'NORING'}`; }));
  }
  ok('keyboard: every stop shows a focus ring', seen.every((s) => s.endsWith('ring') && !s.endsWith('NORING')), seen.join(' > '));
  await p.keyboard.press('Escape'); await sleep(200);
  ok('Escape closes the card', !(await p.evaluate(() => document.querySelector('#card').classList.contains('on'))));
  // keyboard on living titles: focusing a row opens it; Enter opens the piece
  const f = await p.evaluate(() => { const a = document.querySelector('.livel a'); a.focus(); return true; }); await sleep(400);
  ok('keyboard: focused row performs', await p.evaluate(() => document.querySelector('.livel li').classList.contains('on')));
  await p.keyboard.press('Enter'); await sleep(1000);
  ok('keyboard: Enter on a row opens the piece', /\/writing\//.test(p.url()), p.url());
  await p.close();
}

// ── 7. touch: one tap opens the piece; no hover card on touch
{ phase = 'touch';
  const p = await mk({ w: 390, h: 844, mobile: true });
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.livel').scrollIntoView({ behavior: 'instant' })); await sleep(300);
  ok('touch: every row shows its dek', await p.evaluate(() => [...document.querySelectorAll('.livel .dk')].every((d) => d.getBoundingClientRect().height > 20)));
  const box = await (await p.$('.livel li:nth-child(2) a')).boundingBox();
  await p.touchscreen.tap(box.x + 30, box.y + 20); await sleep(1000);
  ok('touch: one tap opens the piece', /\/writing\//.test(p.url()), p.url());
  ok('touch: no hover card', !(await p.evaluate(() => document.querySelector('#card')?.classList.contains('on'))));
  // the sparkle specimen on a phone
  await p.goto(B + '/writing/sparkle/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.doors').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
  const sb = await (await p.$('.doors .spk')).boundingBox(); await p.touchscreen.tap(sb.x + 10, sb.y + 10); await sleep(1700);
  ok('touch: sparkle opens its popover + hint', await p.evaluate(() => !document.querySelector('.doors .pop').hidden && !!document.querySelector('.doors .hint')));
  await p.close();
}

// ── 8. the Baze mock by hand + replay; the other specimens
{ phase = 'mock';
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
  // sola day replay
  await p.goto(B + '/writing/sola/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.medium.agent').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(6000);
  const n = await p.$$eval('.log li', (l) => l.length), on = await p.$$eval('.log li.on', (l) => l.length);
  ok('sola day plays to the end', on === n, `${on}/${n}`);
  await p.click('.medium.agent .replay'); await sleep(300);
  ok('sola replay restarts', (await p.$$eval('.log li.on', (l) => l.length)) < n);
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

// ── 9. reduced motion: no intro, things still work
{ phase = 'reduced';
  const p = await mk({ reduced: true, intro: true });
  await p.goto(B + '/?intro=0', { waitUntil: 'networkidle0' }); await sleep(300);
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('reduced motion: no moonrise', !(await p.evaluate(() => document.documentElement.classList.contains('intro'))));
  await p.evaluate(() => document.querySelector('table.index a[href="/work/baze/"]').click()); await sleep(600);
  ok('reduced motion: navigation works', p.url().endsWith('/work/baze/'));
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(800);
  ok('reduced motion: Baze mock jumps to the end state', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze');
  await p.close();
}

// ── 10. moonrise: first visit, then skip by clicking, then later pages don't replay
{ phase = 'moonrise';
  const p = await mk({ intro: true });
  await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await sleep(200);
  ok('moonrise runs on a first visit', await p.evaluate(() => document.documentElement.classList.contains('intro')));
  await sleep(3500);
  const st = await p.evaluate(() => ({ cls: document.documentElement.className, vis: getComputedStyle(document.querySelector('.lede>p')).opacity, moon: getComputedStyle(document.querySelector('#moon')).opacity }));
  ok('moonrise finishes: page + rail moon visible', !/intro/.test(st.cls) && st.vis === '1' && st.moon === '1', JSON.stringify(st));
  await p.goto(B + '/work/baze/', { waitUntil: 'domcontentloaded' }); await sleep(150);
  ok('moonrise only once per visit', !(await p.evaluate(() => document.documentElement.classList.contains('intro'))));
  const p2 = await mk({ intro: true });
  await p2.goto(B + '/', { waitUntil: 'domcontentloaded' }); await sleep(300);
  const lk = await p2.evaluate(() => { const r = document.querySelector('.hlead').getBoundingClientRect(); return [r.x + 5, r.y + 5]; });
  await p2.mouse.click(lk[0], lk[1]); await sleep(500);
  const s2 = await p2.evaluate(() => ({ cls: document.documentElement.className, vis: getComputedStyle(document.querySelector('.lede>p')).opacity, url: location.href, y: scrollY }));
  ok('moonrise: a click skips straight to the page', !/intro/.test(s2.cls) && s2.vis === '1', JSON.stringify(s2));
  ok('moonrise: the skipping click does not also press the invisible link under it', !s2.url.includes('/work/') && s2.y === 0, JSON.stringify(s2));
  await p.close(); await p2.close();
}

// ── 11. the gate
{ phase = 'gate';
  const ctx2 = await browser.createBrowserContext(); const p = await ctx2.newPage(); await p.setViewport({ width: 1440, height: 900 });
  await p.evaluateOnNewDocument(() => sessionStorage.setItem('sp-intro', '1'));
  await p.goto(B + '/').catch(() => {}); await sleep(1500);
  ok('gate: no key → under construction', (await p.evaluate(() => location.href)).endsWith('/under-construction/'), p.url());
  await p.goto(B + '/work/baze/?preview=wrong', { waitUntil: 'networkidle0' }); await sleep(500);
  ok('gate: wrong key → under construction', p.url().endsWith('/under-construction/'), p.url());
  await p.goto(B + '/work/baze/?preview=testkey#x', { waitUntil: 'networkidle0' }); await sleep(600);
  ok('gate: right key opens the page and cleans the URL', p.url().endsWith('/work/baze/#x') && (await p.evaluate(() => getComputedStyle(document.body).visibility)) === 'visible', p.url());
  await p.evaluate(() => document.querySelector('.csnav a').click()); await sleep(900);
  await p.goBack(); await sleep(1000);
  ok('gate: Back to the first page (after the key) still swaps the content', !!(await p.$('.cs h1')) && p.url().includes('/work/baze/'), p.url());
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('gate: key remembered', new URL(p.url()).pathname === '/');
  await p.goto(B + '/?preview=off', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('gate: ?preview=off forgets', p.url().endsWith('/under-construction/'));
  await p.close();
}

// ── 12. links, endpoints, metadata
{ phase = 'links';
  const p = await mk();
  const hrefs = new Set();
  for (const path of PAGES) { await p.goto(B + path, { waitUntil: 'networkidle0' }); (await p.$$eval('a[href]', (as) => as.map((a) => a.href))).forEach((h) => hrefs.add(h)); }
  const bad = [];
  for (const h of hrefs) { const u = new URL(h); if (u.origin !== B) continue; const r = await fetch(u.origin + u.pathname); if (r.status !== 200) bad.push(`${u.pathname} ${r.status}`);
    if (u.hash) { const page = await (await fetch(u.origin + u.pathname)).text(); if (!page.includes(`id="${decodeURIComponent(u.hash.slice(1))}"`)) bad.push(`missing anchor ${u.pathname}${u.hash}`); } }
  ok('every internal link resolves (incl. #anchors)', bad.length === 0, bad.join(', '));
  const ext = [...hrefs].filter((h) => !h.startsWith(B) && !h.startsWith('mailto:'));
  console.log('external links: ' + ext.join(' '));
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
  await p.evaluate(() => document.querySelector('.livel a[href="/writing/the-sheet/"]').click()); await sleep(900);
  const hm = await p.evaluate(() => ({ t: document.title, c: document.querySelector('link[rel=canonical]')?.href, ld: document.querySelectorAll('script[type="application/ld+json"]').length, desc: document.querySelector('meta[name=description]').content }));
  ok('soft nav swaps title/canonical/JSON-LD', /board/i.test(hm.t) && hm.c.endsWith('/writing/the-sheet/') && hm.ld === 1, JSON.stringify(hm));
  await p.close();
}

// ── 13. 한국어: the /ko/ pages, the 한/EN switch, staying in your language, landing on the same spot
{ phase = 'ko';
  const p = await mk();
  for (const path of KO) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      alt: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang + ' ' + new URL(l.href).pathname),
      hangul: /[가-힣]/.test(document.querySelector('main').textContent),
      leak: [...document.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin && !a.closest('.rail .lang') && a.pathname !== '/rss.xml' && !a.pathname.startsWith('/ko/')).map((a) => a.pathname),
      sw: document.querySelector('.rail .lang a')?.getAttribute('href'),
      font: document.fonts.check('500 20px "Noto Serif KR"', '가'),
    }));
    ok(`ko ${path}: lang=ko, Korean text, hreflang en+ko`, m.lang === 'ko' && m.hangul && m.alt.includes('ko ' + path) && m.alt.includes('en ' + path.slice(3)), JSON.stringify(m));
    ok(`ko ${path}: every internal link stays in Korean`, m.leak.length === 0, m.leak.join(' '));
    ok(`ko ${path}: EN goes to the same page in English`, m.sw === path.slice(3), m.sw);
    ok(`ko ${path}: Korean serif font loaded`, m.font);
  }
  // English pages point 한 at their Korean twin, and keep it current across soft navigation (the rail persists)
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  ok('en home: 한 → /ko/', (await p.$eval('.rail .lang a', (a) => a.getAttribute('href'))) === '/ko/');
  await p.evaluate(() => document.querySelector('.livel a[href="/writing/the-sheet/"]').click()); await sleep(900);
  ok('after soft nav, 한 → the Korean twin of this page', (await p.$eval('.rail .lang a', (a) => a.getAttribute('href'))) === '/ko/writing/the-sheet/');
  // switch mid-page: land on the same block, at about the same height
  await p.evaluate(() => document.querySelector('.prose figure.dd').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(400);
  const before = await p.evaluate(() => Math.round(document.querySelector('.prose figure.dd').getBoundingClientRect().top));
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0' }), p.click('.rail .lang a')]); await sleep(900);
  const after = await p.evaluate(() => ({ path: location.pathname, lang: document.documentElement.lang, top: Math.round(document.querySelector('.prose figure.dd').getBoundingClientRect().top), intro: document.documentElement.classList.contains('intro') }));
  ok('한 switches to /ko/ (lang ko, no moonrise)', after.path === '/ko/writing/the-sheet/' && after.lang === 'ko' && !after.intro, JSON.stringify(after));
  ok('switching keeps your place on the page', Math.abs(after.top - before) < 120, `before=${before} after=${after.top}`);
  // Korean pages navigate softly among themselves, cards and labels in Korean
  await p.evaluate(() => document.querySelector('a.back').click()); await sleep(1200);
  ok('ko: ← 글 goes to /ko/#writing', new URL(p.url()).pathname === '/ko/', p.url());
  await p.evaluate(() => document.querySelector('.lede a[data-card="baze"]').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200);
  await p.mouse.move(2, 2); await sleep(300); await p.hover('.lede a[data-card="baze"]'); await sleep(700);
  const card = await p.evaluate(() => ({ t: document.querySelector('#card').textContent, links: [...document.querySelectorAll('#card a')].filter((a) => a.origin === location.origin).map((a) => a.pathname) }));
  ok('ko: hover card is Korean and links stay in Korean', /[가-힣]/.test(card.t) && card.links.every((l) => l.startsWith('/ko/')), JSON.stringify(card));
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0' }), p.click('.rail .lang a')]);
  ok('EN switches back to English', new URL(p.url()).pathname === '/' && (await p.evaluate(() => document.documentElement.lang)) === 'en', p.url());
  // phones: the switch sits in the top bar and is tappable
  const ph = await mk({ w: 390, h: 844, mobile: true });
  await ph.goto(B + '/ko/', { waitUntil: 'networkidle0' });
  const bx = await ph.evaluate(() => { const r = document.querySelector('.rail .lang').getBoundingClientRect(); return { x: r.left, r: r.right, y: r.top, h: r.height }; });
  ok('phone: 한/EN visible in the bar', bx.r <= 390 && bx.y >= 0 && bx.y < 80 && bx.h > 0, JSON.stringify(bx));
  await ph.close(); await p.close();
}

// ── greeting POC: the first sentence follows ?for=, ?src= or the referrer, and remembers it for the session.
// Referers are http:// because Chrome sends none on an https → http://localhost step down.
{
  phase = 'greeting';
  const G = () => document.querySelector('[data-greet]').textContent;
  const greet = async (p, url, opts = {}) => { await p.goto(B + url, { waitUntil: 'networkidle0', ...opts }); return p.evaluate(() => ({ g: document.querySelector('[data-greet]').textContent, url: location.pathname + location.search, tag: !!document.querySelector('.lede b') })); };
  const cases = [
    ['/', {}, "Hi, I'm Sean."],
    ['/?for=stripe', {}, "Hi, Stripe team. I'm Sean."],
    ['/?for=open-ai', {}, "Hi, Open Ai team. I'm Sean."],
    ['/?for=McKinsey%20%26%20Co', {}, "Hi, McKinsey & Co team. I'm Sean."],
    ['/?for=%3Cb%3Ex%3C%2Fb%3E', {}, "Hi, Bxb team. I'm Sean."],
    ['/?src=github', {}, "Hi, and welcome over from GitHub. I'm Sean."],
    ['/?src=bogus', {}, "Hi, I'm Sean."],
    ['/', { referer: 'http://www.linkedin.com/' }, "Hi, and welcome over from LinkedIn. I'm Sean."],
    ['/', { referer: 'http://app.greenhouse.io/people/1' }, "Hi, thanks for reading past the résumé. I'm Sean."],
    ['/', { referer: 'http://www.google.com/' }, "Hi, I'm Sean."],
    ['/ko/?for=토스', {}, '토스 팀 여러분, 안녕하세요. 박상현이에요.'],
    ['/ko/', {}, '안녕하세요, 박상현이에요.'],
  ];
  for (const [url, opts, want] of cases) {
    const p = await mk(); const r = await greet(p, url, opts);
    ok(`greeting ${url} ${opts.referer || ''}`, r.g === want && !/[?&](for|src)=/.test(r.url) && !r.tag, JSON.stringify(r));
    await p.close();
  }
  const p = await mk();
  await greet(p, '/?for=stripe&intro=0#work');
  ok('greeting: other params and hash survive', await p.evaluate(() => location.search === '?intro=0' && location.hash === '#work'));
  const again = await greet(p, '/');
  ok('greeting: kept for the session', again.g === "Hi, Stripe team. I'm Sean.", JSON.stringify(again));
  await p.evaluate(() => document.querySelector('.livel a[href="/writing/the-sheet/"]').click()); await sleep(900);
  await p.evaluate(() => document.querySelector('.rail .me').click()); await sleep(900);
  ok('greeting: survives soft nav back home', (await p.evaluate(G)) === "Hi, Stripe team. I'm Sean.", await p.evaluate(G));
  await p.goto(B + '/writing/sola/?for=figma', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.rail .me').click()); await sleep(900);
  ok('greeting: a ?for= on a post page carries to home', (await p.evaluate(G)) === "Hi, Figma team. I'm Sean." && !(await p.evaluate(() => location.search)), await p.evaluate(G));
  const re = await greet(p, '/?for=notion');
  ok('greeting: a new ?for= replaces the old one', re.g === "Hi, Notion team. I'm Sean.", JSON.stringify(re));
  await p.screenshot({ path: '../out/shots/greeting-1440.png' });
  await p.close();
  const m = await mk({ w: 390, h: 844, mobile: true }); await greet(m, '/?for=mckinsey-and-company');
  await m.screenshot({ path: '../out/shots/greeting-390.png' }); const a = await m.evaluate(audit);
  ok('greeting 390: long company name, no overflow', a.sw <= a.W + 1 && a.n === 0, a.over.join(' | ')); await m.close();
}

// ── 15. real Baze screens, the About photo frame, the case study's alignment, tonight's moon, share cards per piece
{ phase = 'screens';
  for (const lang of ['', '/ko']) {
    const p = await mk();
    await p.goto(B + lang + '/', { waitUntil: 'networkidle0' });
    const home = await p.evaluate(() => { const i = document.querySelector('.reel .rc img'), a = document.querySelector('.hero .hlead'); return { w: i.naturalWidth, alt: i.alt.length, href: a.pathname, now: !!document.querySelector('#now, .proj') }; });
    ok(`screens ${lang || '/'}: home hero shows real screens, with a line above it linked to the case study; no "working on now" section`, home.w > 1000 && home.alt > 20 && home.href.endsWith('/work/baze/') && !home.now, JSON.stringify(home));
    if (!lang) await p.screenshot({ path: '../out/shots/hero-lead-1440.png', clip: await p.evaluate(() => { const r = document.querySelector('.lede-wrap').getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: 1440, height: r.height + 80 }; }) });
    // no photo yet: no empty frame, no placeholder line (both come back once they're real)
    const ab = await p.evaluate(() => ({ frame: !!document.querySelector('.about .portrait'), ph: !!document.querySelector('.about .ph'), text: Math.round(document.querySelector('.about .aboutin > div').getBoundingClientRect().left - document.querySelector('.about h2').getBoundingClientRect().left) }));
    ok(`screens ${lang || '/'}: About shows no empty photo frame or placeholder, words line up with the heading`, !ab.frame && !ab.ph && Math.abs(ab.text) <= 2, JSON.stringify(ab));
    // clicking the wall follows the same link
    await p.evaluate(() => document.querySelector('.reel').scrollIntoView({ block: 'center' })); await sleep(300);
    await p.click('.reel'); await sleep(1500);
    ok(`screens ${lang || '/'}: clicking the hero wall opens the case study`, new URL(p.url()).pathname.endsWith('/work/baze/'), p.url());
    await p.goto(B + lang + '/work/baze/', { waitUntil: 'networkidle0' });
    const cs = await p.evaluate(async () => {
      const imgs = [...document.querySelectorAll('.cs .shot img')];
      for (const i of imgs) { i.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 250)); }
      const L = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().left) : null; };
      return { n: imgs.length, loaded: imgs.every((i) => i.complete && i.naturalWidth > 0), srcs: imgs.map((i) => i.getAttribute('src')), h1: L('.cs h1'), dek: L('.cs .dek'), tldr: L('.cs .tldr'), h2: L('.cs .body h2'), p: L('.cs .body p:not(.tldr)'), fig: L('.cs .body .fig') };
    });
    const film = await p.evaluate(async () => { const v = document.querySelector('.cs video.film'); v.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 1800)); return { t: +v.currentTime.toFixed(2), paused: v.paused, label: (v.getAttribute('aria-label') || '').length, w: v.videoWidth }; });
    ok(`screens ${lang || '/'}: the case study opens with Baze's film, playing while on screen`, film.t > .3 && !film.paused && film.label > 40 && film.w === 1280, JSON.stringify(film));
    ok(`screens ${lang || '/'}: the case study has 3 real screens, all loaded, in its language`, cs.n === 3 && cs.loaded && cs.srcs.filter((s) => /-(en|ko)\.webp$/.test(s)).every((s) => s.endsWith((lang ? 'ko' : 'en') + '.webp')), JSON.stringify(cs));
    ok(`screens ${lang || '/'}: case study body lines up with the title`, [cs.dek, cs.tldr, cs.h2, cs.p, cs.fig].filter((x) => x !== null).every((x) => Math.abs(x - cs.h1) <= 2), JSON.stringify(cs));
    await p.close();
  }
  // the footer's moon: the lit side is the light colour in both themes
  for (const theme of ['light', 'dark']) {
    const p = await mk({ theme });
    await p.goto(B + '/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => { const c = document.querySelector('#dmoon circle'), pth = document.querySelector('#dmoon path'); const lum = (s) => { const [r, g, b] = s.match(/\d+/g).map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; return { lit: getComputedStyle(pth).fill, dark: getComputedStyle(c).fill, brighter: lum(getComputedStyle(pth).fill) > lum(getComputedStyle(c).fill) }; });
    ok(`moon ${theme}: footer moon's lit side is brighter than its dark side`, m.brighter, JSON.stringify(m));
    await p.close();
  }
  // every piece has its own share card, in its language, and the file is there
  const p = await mk();
  for (const path of [...EN, ...KO].filter((x) => x.includes('/writing/'))) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const og = await p.evaluate(() => ({ img: document.querySelector('meta[property="og:image"]').content, tw: document.querySelector('meta[name="twitter:image"]').content, alt: document.querySelector('meta[property="og:image:alt"]').content, ld: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find((n) => n['@type'] === 'BlogPosting')?.image }));
    const slug = path.split('/').filter(Boolean).pop(), want = `/og/${path.startsWith('/ko/') ? 'ko/' : ''}${slug}.jpg`;
    const r = await fetch(B + want), bytes = r.ok ? (await r.arrayBuffer()).byteLength : 0;
    ok(`share card ${path}: its own image, file present`, new URL(og.img).pathname === want && og.tw === og.img && og.ld === og.img && og.alt.length > 10 && r.status === 200 && /jpeg/.test(r.headers.get('content-type') || '') && bytes > 10000, JSON.stringify({ ...og, status: r.status, bytes }));
  }
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  ok('share card: home keeps the site card', (await p.evaluate(() => document.querySelector('meta[property="og:image"]').content)).endsWith('/og.png'));
  // /ko/ pages describe themselves in Korean to search and link previews (meta, og, twitter, JSON-LD) and share the Korean card
  for (const path of ['/ko/', '/ko/work/baze/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const k = await p.evaluate(() => { const c = (s) => document.querySelector(s)?.content || ''; const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find((n) => /ProfilePage|Article/.test(n['@type'])); return { d: c('meta[name=description]'), og: c('meta[property="og:description"]'), tw: c('meta[name="twitter:description"]'), alt: c('meta[property="og:image:alt"]'), twAlt: c('meta[name="twitter:image:alt"]'), img: c('meta[property="og:image"]'), ld: ld?.description || '' }; });
    const ko = (s) => /[가-힣]/.test(s);
    ok(`ko meta ${path}: description, og, twitter, image alt and JSON-LD are Korean; Korean site card`, [k.d, k.og, k.tw, k.alt, k.twAlt, k.ld].every(ko) && k.img.endsWith('/og-ko.png'), JSON.stringify(k));
  }
  await p.close();
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const s = await mk({ w, h, mobile });
    await s.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
    await s.evaluate(async () => { for (const i of document.querySelectorAll('.cs .shot img')) { i.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 200)); } scrollTo(0, 0); }); await sleep(400);
    const a = await s.evaluate(audit); ok(`screens ${w}: case study has no overflow`, a.sw <= a.W + 1 && a.n === 0, a.over.join(' | '));
    await s.close();
  }
}

// ── living titles that show the work: every listed title performs in the list and on its piece, in both languages,
// without moving a word; what floats stays inside the viewport and covers no text (its own title, the row above, the crumbs)
{
  const SHOW = ['the-sheet', 'palette', 'redesign-skill', 'data-model', 'sola'];
  const probe = (sel) => {
    const h = document.querySelector(sel), lt = h.querySelector('.lt'), W = document.documentElement.clientWidth, txt = [], bad = [];
    const tw = document.createTreeWalker(lt, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) { if (n.parentElement.closest('.fl')) continue; const r = document.createRange(); r.selectNodeContents(n); txt.push(...[...r.getClientRects()].map((b) => [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)])); }
    const X = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    const others = []; const prev = h.previousElementSibling?.querySelector('.lt'); const crumbs = h.matches('.ptitle') ? document.querySelector('.crumbs') : null;
    for (const o of [prev, crumbs]) if (o) { const r = document.createRange(); r.selectNodeContents(o); others.push(...r.getClientRects()); }
    const fl = [...h.querySelectorAll('.fl, .fl .pg')].filter((f) => !f.matches('.stk,.cites') && +getComputedStyle(f).opacity > 0.05 && getComputedStyle(f).display !== 'none').map((f) => [f.className, f.getBoundingClientRect()]);
    const own = txt.map(([l, t, w, hh]) => ({ left: l, top: t, right: l + w, bottom: t + hh }));
    fl.forEach(([c, r], i) => {
      if (r.left < -1 || r.right > W + 1) bad.push(`${c} leaves the viewport [${Math.round(r.left)},${Math.round(r.right)}]`);
      if (own.some((t) => X(r, t))) bad.push(`${c} covers the title`);
      if (others.some((t) => X(r, t))) bad.push(`${c} covers the line above`);
      fl.forEach(([c2, r2], k) => { if (k > i && X(r, r2) && !(c.includes('pg') && c2.includes('pg'))) bad.push(`${c} and ${c2} collide`); });
    });
    return { txt: JSON.stringify(txt), bad, on: h.classList.contains('on'), n: fl.length };
  };
  // how far any word of the title moved between two probes (rects are rounded, and a phone scrolls in half pixels: 1px is still)
  const shift = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b); return A.length !== B.length ? 99 : Math.max(0, ...A.flatMap((r, i) => r.map((v, k) => Math.abs(v - B[i][k])))); };
  for (const [w, hgt, mobile, theme] of [[1440, 900, false, 'light'], [1440, 900, false, 'dark'], [390, 844, true, 'light']]) {
    for (const L of ['', '/ko']) {
      const p = await mk({ w, h: hgt, mobile, theme }); phase = `show the work ${w} ${L || 'en'}`;
      await p.goto(B + L + '/', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      for (const s of mobile ? [] : SHOW) { // phones: one tap opens the piece, which performs on arrival (below)
        const sel = `.livel li[data-s="${s}"]`;
        await p.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(400);
        const before = await p.evaluate(probe, sel);
        const box = await (await p.$(`${sel} .lt`)).boundingBox();
        if (mobile) await p.touchscreen.tap(box.x + 20, box.y + box.height / 2); else await p.mouse.move(box.x + 20, box.y + box.height / 2);
        await sleep(2700);
        const a = await p.evaluate(probe, sel);
        const mv = shift(before.txt, a.txt);
        ok(`${w} ${theme} ${L || 'en'} list ${s}: performs, nothing moves, floats clear`, a.on && mv <= 1 && a.bad.length === 0 && (s === 'data-model' || a.n > 0), JSON.stringify({ on: a.on, moved: mv, bad: a.bad, n: a.n }));
        if (!mobile) { await p.mouse.move(2, 2); await sleep(400); }
      }
      for (const s of SHOW) {
        await p.goto(B + L + `/writing/${s}/`, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
        const before = await p.evaluate(probe, '.ptitle');
        await sleep(1600);
        const a = await p.evaluate(probe, '.ptitle');
        const mv = shift(before.txt, a.txt);
        ok(`${w} ${theme} ${L || 'en'} piece ${s}: performs on arrival, nothing moves, floats clear`, a.on && mv <= 1 && a.bad.length === 0, JSON.stringify({ on: a.on, moved: mv, bad: a.bad }));
      }
      await p.close();
    }
  }
  // reduced motion: each performance shows its end state (the has-many arc included)
  const r = await mk({ w: 1440, h: 900, reduced: true }); phase = 'show the work reduced';
  await r.goto(B + '/writing/data-model/', { waitUntil: 'networkidle0' }); await sleep(900);
  ok('reduced motion: the has-many arc shows', await r.evaluate(() => { const p = document.querySelector('.ptitle .conn path'), t = document.querySelector('.ptitle .conn text'); return !!p && getComputedStyle(p).strokeDashoffset.startsWith('0') && +getComputedStyle(t).opacity === 1; }));
  await r.goto(B + '/writing/redesign-skill/', { waitUntil: 'networkidle0' }); await sleep(900);
  ok('reduced motion: redesign-skill shows where it ended', await r.evaluate(() => /20 variants/.test(document.querySelector('.ptitle .stat').textContent) && +getComputedStyle(document.querySelector('.ptitle .stat')).opacity === 1));
  await r.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(900);
  ok('reduced motion: the sheet shows on main', await r.evaluate(() => /on main/.test(document.querySelector('.ptitle .cv').textContent) && document.querySelector('.ptitle').classList.contains('drawn')));
  await r.close();
}

// ── the Writing list never moves: every row's box (and the home pane's) is the same before and while you point at or
// focus any row, at 1440 and 1024, on the home (pane) and in a piece's Keep reading (deks always on). The home pane
// always shows one piece: the first on load with no row marked, then the last one pointed at, kept after leaving
{
  // rows: their place on the page and size. The pane is sticky, so only its size counts
  const rects = () => [...[...document.querySelectorAll('.livel>li')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; }),
    ...[...document.querySelectorAll('.livew .lpane')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.width, r.height]; })].map((x) => x.map((v) => Math.round(v * 2) / 2));
  const diff = (a, b) => a.length !== b.length ? 99 : Math.max(0, ...a.flatMap((r, i) => r.map((v, k) => Math.abs(v - b[i][k]))));
  for (const [w, hgt] of [[1440, 900], [1024, 768]]) {
    for (const path of ['/', '/ko/', '/writing/palette/', '/ko/writing/palette/']) {
      const p = await mk({ w, h: hgt }); phase = `list shift ${w} ${path}`;
      await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const home = !path.includes('writing');
      await p.evaluate(() => document.querySelector('.livel').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(400);
      if (home && w === 1440) ok(`${path}: the pane shows the first piece on load, no row marked`, await p.evaluate(() => {
        const on = [...document.querySelectorAll('.lpane .pi')].filter((x) => +getComputedStyle(x).opacity > .5), ls = [...document.querySelectorAll('.livel>li')];
        const same = (f) => new Set(ls.map(f)).size === 1;
        return on.length === 1 && on[0].dataset.s === ls[0].dataset.s && same((l) => getComputedStyle(l).borderBottomColor) && same((l) => getComputedStyle(l.querySelector('.lt')).color);
      }));
      const base = await p.evaluate(rects); let pt = 0, kb = 0, panes = true;
      const n = await p.$$eval('.livel>li', (l) => l.length);
      for (let i = 0; i < n; i++) {
        const lt = (await p.$$('.livel>li .lt'))[i], bb = await lt.boundingBox();
        if (bb.y < 0 || bb.y + bb.height > hgt) { await lt.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200); }
        const b2 = await lt.boundingBox(); await p.mouse.move(b2.x + Math.min(30, b2.width / 2), b2.y + b2.height / 2, { steps: 3 }); await sleep(450);
        pt = Math.max(pt, diff(base, await p.evaluate(rects)));
        if (home) panes &&= await p.evaluate((i) => { const li = document.querySelectorAll('.livel>li')[i], on = [...document.querySelectorAll('.lpane .pi.on')]; return li.classList.contains('on') && on.length === 1 && on[0].dataset.s === li.dataset.s; }, i);
      }
      await p.mouse.move(2, 2); await sleep(500);
      if (home) ok(`${w} ${path}: pane follows the pointer and keeps the last piece after leaving`, panes && await p.evaluate(() => { const ls = [...document.querySelectorAll('.livel>li')], last = ls[ls.length - 1]; return !last.classList.contains('on') && document.querySelector('.lpane .pi.on')?.dataset.s === last.dataset.s; }));
      await p.evaluate(() => document.querySelector('.livel a').focus()); await sleep(450);
      for (let i = 0; i < n; i++) {
        if (i) { await p.keyboard.press('Tab'); await sleep(450); }
        kb = Math.max(kb, diff(base, await p.evaluate(rects)));
      }
      ok(`${w} ${path}: no row moves on pointer or keyboard`, pt <= .5 && kb <= .5, `pointer ${pt}px, keyboard ${kb}px`);
      if (home && w === 1440) await p.screenshot({ path: `../out/shots/pane-${path === '/' ? 'en' : 'ko'}-1440.png` });
      await p.close();
    }
  }
}

// ── 16. /lab/hero/ (2026-12-06): the wall and the filmstrip, switched in place. The filmstrip: one flat screen as wide as
// the text column with the next one peeking in at the window's right edge; the clip in front plays at 1x and the strip
// slides one step (T.move) when it ends; pointing or tabbing in holds it; pause, previous and next work; the caption and
// the count follow the screen; arrow keys move it; phones swipe; reduced motion gets stills only, and the buttons still work.
{ phase = 'lab-hero';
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
    await p.screenshot({ path: `../out/shots/lab-hero-film-${w}.png` });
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
    await p.screenshot({ path: `../out/shots/lab-hero-wall-${w}.png` });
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
    await p.screenshot({ path: '../out/shots/lab-hero-film-390.png' });
    await p.close(); }
  // Korean: the same strip in Korean, linking to the Korean case study
  { const p = await mk();
    await p.goto(B + '/ko/lab/hero/', { waitUntil: 'networkidle0' });
    const k = await p.evaluate(() => ({ href: document.querySelector('.filmstrip .fi a').getAttribute('href'), cap: document.querySelector('.fcap>span:not([hidden])').textContent, alt: document.querySelector('.filmstrip .fi img').alt, btn: document.querySelector('.filmstrip .fnext').getAttribute('aria-label') }));
    ok('lab hero /ko/: Korean captions, alt text and controls; screens open the Korean case study', k.href === '/ko/work/baze/' && /[가-힣]/.test(k.cap) && /[가-힣]/.test(k.alt) && /[가-힣]/.test(k.btn), JSON.stringify(k));
    await p.screenshot({ path: '../out/shots/lab-hero-film-ko-1440.png' });
    await p.close(); }
}

// ── resume (2026-12-15): /resume/ (engineering) and /resume/pm/ open for anyone with the link, no preview key, no
// moonrise; noindex; one column with standard headings; each has its own PDF; nothing on the site links to them
{ phase = 'resume';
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
          loader: !!document.querySelector('.loader,.rail,.colophon'), theme: document.documentElement.dataset.theme,
          bg: getComputedStyle(document.documentElement).backgroundColor }));
        ok(`resume ${r.path} ${w} ${theme}: opens without the preview key, no moonrise, no rail or footer`, s.url === r.path && s.vis === 'visible' && !/gated|intro/.test(s.cls) && !s.loader, JSON.stringify(s));
        ok(`resume ${r.path} ${w} ${theme}: follows the theme`, s.theme === theme && (theme === 'dark' ? s.bg === 'rgb(18, 17, 15)' : s.bg === 'rgb(238, 234, 223)'), JSON.stringify(s));
        const a = await p.evaluate(audit);
        ok(`resume ${r.path} ${w} ${theme}: no horizontal overflow`, a.sw <= a.W + 1 && a.n === 0, `sw=${a.sw} W=${a.W} ${a.over.join(' | ')}`);
        // dates: on desktop each sits on its row's right edge, on the name's baseline; on phones under the name
        const d = await p.evaluate(() => [...document.querySelectorAll('.cv h3')].map((h) => {
          // a zero-size inline-block sits on its line's baseline, so its top is the baseline
          const base = (el) => { const m = document.createElement('i'); m.style.cssText = 'display:inline-block;width:0;height:0'; el.prepend(m); const y = m.getBoundingClientRect().top; m.remove(); return y; };
          const b = h.querySelector('.org b'), w = h.querySelector('.when'), o = b.getBoundingClientRect(), t = w.getBoundingClientRect(), c = document.querySelector('.cv-sec').getBoundingClientRect();
          return { right: Math.round(c.right - t.right), dy: Math.round((base(w) - base(b)) * 10) / 10, under: t.top >= o.bottom - 1, left: Math.round(t.left - c.left) }; }));
        ok(`resume ${r.path} ${w} ${theme}: dates line up`, d.length === 4 && d.every((x) => w > 640 ? x.right === 0 && Math.abs(x.dy) <= 0.5 : x.under && x.left === 0), JSON.stringify(d));
        await p.screenshot({ path: `../out/shots/resume${r.path.replace(/\W+/g, '_')}${w}-${theme}.png`, fullPage: true });
        await p.close();
      }
    }
    const p = await mk({ key: false, ctx });
    await p.goto(B + r.path, { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => ({ robots: [...document.querySelectorAll('meta[name=robots]')].map((x) => x.content), h1: [...document.querySelectorAll('h1')].map((x) => x.textContent),
      h2: [...document.querySelectorAll('h2')].map((x) => x.textContent), line: document.querySelector('.cv-line').textContent, text: document.querySelector('main').innerText,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')), dl: document.querySelector('a.cv-dl')?.getAttribute('href'), dlName: document.querySelector('a.cv-dl')?.getAttribute('download'),
      imgs: document.querySelectorAll('main img, main svg, main canvas').length }));
    ok(`resume ${r.path}: noindex`, m.robots.length === 1 && m.robots[0] === 'noindex', JSON.stringify(m.robots));
    ok(`resume ${r.path}: one h1 and the standard headings, real text, no images`, m.h1.join() === 'Sean Park' && m.h2.join() === 'Experience,Education,Skills' && m.line.startsWith(r.line) && m.imgs === 0, JSON.stringify({ h1: m.h1, h2: m.h2, line: m.line, imgs: m.imgs }));
    ok(`resume ${r.path}: only its own version`, !m.text.includes(r.not) && !m.links.some((h) => /^\/resume\/(pm\/)?$/.test(h)), JSON.stringify(m.links));
    // job headers (2026-12-22): the right-hand side is the dates alone, so a parser that splits at the date doesn't
    // read the city into the title; the city sits with the org
    const hd = await p.evaluate(() => [...document.querySelectorAll('.cv h3')].map((h) => [h.querySelector('.org').textContent, h.querySelector('.when').textContent]));
    ok(`resume ${r.path}: job headers keep only the dates on the right`, hd.length === 4 && hd.every(([, w]) => /^(\w{3} )?\d{4} – ((\w{3} )?\d{4}|Present)$/.test(w)) && hd[0][0].startsWith('Mindlogic, Seoul · '), JSON.stringify(hd));
    // typographic marks (2026-12-23): ’ and ×, and no → (not in Newsreader, so it would print in another font)
    ok(`resume ${r.path}: typographic marks`, !/['→]|\dx\b/.test(m.text), (m.text.match(/.{0,12}(['→]|\dx\b).{0,6}/g) || []).join(' | '));
    // a bullet's wrapped lines start where its first line does
    const hang = await p.evaluate(() => [...document.querySelectorAll('.cv-job li')].map((li) => { const g = document.createRange(); g.selectNodeContents(li); const x = [...g.getClientRects()].map((q) => q.left); return Math.max(...x) - Math.min(...x); }));
    ok(`resume ${r.path}: bullets hang straight`, hang.length > 5 && hang.every((x) => x <= 0.6), hang.map((x) => x.toFixed(1)).join(' '));
    ok(`resume ${r.path}: links shown as plain text`, ['seanpark1107@gmail.com', 'seanpark.page', 'github.com/spark33', 'linkedin.com/in/spark6'].every((t) => m.text.includes(t)));
    const res = await fetch(B + m.dl), buf = Buffer.from(await res.arrayBuffer());
    ok(`resume ${r.path}: Download PDF points at its PDF, which is there`, m.dl === r.pdf && !!m.dlName && res.status === 200 && buf.subarray(0, 5).toString() === '%PDF-', `${m.dl} ${res.status} ${buf.length}B`);
    // print: the button and any chrome are gone, and it's light even for a dark-mode visitor
    await p.evaluate(() => { localStorage.setItem('theme', 'dark'); }); await p.reload({ waitUntil: 'networkidle0' }); await p.emulateMediaType('print');
    const pr = await p.evaluate(() => ({ btn: getComputedStyle(document.querySelector('.cv-dl')).display, bg: getComputedStyle(document.documentElement).backgroundColor, fg: getComputedStyle(document.querySelector('.cv h1')).color, body: parseFloat(getComputedStyle(document.querySelector('main.cv')).fontSize) }));
    ok(`resume ${r.path}: print hides the button and prints light`, pr.btn === 'none' && pr.bg === 'rgb(255, 255, 255)' && pr.fg === 'rgb(27, 26, 23)', JSON.stringify(pr));
    ok(`resume ${r.path}: prints at its own body size`, Math.abs(pr.body - (r.path === '/resume/pm/' ? 14 : 40 / 3)) < 0.1, `${pr.body}px`); // 10.5pt PM, 10pt engineering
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

ok('no JS errors anywhere', errors.length === 0, [...new Set(errors)].slice(0, 15).join('\n   '));
console.log(`\n${fails} failing`);
await browser.close();
