import fs from 'node:fs';
import { B, ROOT, EN, KO, PAGES, sleep, ok, setPhase, mk } from '../helpers.mjs';

// Links, endpoints, metadata
const links = async () => {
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
  await p.evaluate(() => document.querySelector('#writing a[href="/work/the-sheet/"]').click()); await sleep(900);
  const hm = await p.evaluate(() => ({ t: document.title, c: document.querySelector('link[rel=canonical]')?.href, ld: document.querySelectorAll('script[type="application/ld+json"]').length, desc: document.querySelector('meta[name=description]').content }));
  ok('soft nav swaps title/canonical/JSON-LD', /board/i.test(hm.t) && hm.c.endsWith('/work/the-sheet/') && hm.ld === 1, JSON.stringify(hm));
  await p.close();
};

// The pieces moved from /writing/ to /work/ (2026-12-28): each old address goes to the same page there, with its #section, in its language, and says so
// without script too. The home's #writing still lands on the pieces
const moved = async () => {
  setPhase('moved');
  const p = await mk(), old = [...EN, ...KO].filter((x) => !/\/work\/baze/.test(x) && /\/work\//.test(x)).map((x) => [x.replace('/work/', '/writing/'), x]), bad = [];
  for (const [from, to] of old) { const html = await (await fetch(B + from)).text();
    if (!html.includes(`content="0; url=${to}"`) || !html.includes(`<link rel="canonical" href="https://seanpark.page${to}"`) || !/noindex/.test(html)) bad.push(`${from}: no refresh, canonical or noindex`);
    await p.goto(B + from + '?still=1#main').catch(() => {}); await p.waitForFunction(() => /\/work\//.test(location.pathname) && document.querySelector('h1'), { timeout: 5000 }).catch(() => {});
    const at = await p.evaluate(() => location.pathname + location.search + location.hash); if (at !== to + '?still=1#main') bad.push(`${from} → ${at}`); }
  ok('every old /writing/ address goes to its page under /work/, with what came after it', old.length === 20 && !bad.length, bad.join(', ') || `${old.length} addresses`);
  const left = []; for (const path of PAGES) { const html = await (await fetch(B + path)).text(); for (const [, h] of html.matchAll(/(?:href|content)="([^"]*\/writing\/(?:[a-z-]+\/)?(?:#[^"]*)?)"/g)) left.push(`${path} ${h}`); }
  ok('no page links to an old address', !left.length, left.slice(0, 5).join(', '));
  for (const L of ['/', '/ko/']) { await p.goto(B + L + '#writing', { waitUntil: 'networkidle0' }); await sleep(300); const r = await p.evaluate(() => ({ t: Math.round(document.querySelector('#writing').getBoundingClientRect().top), h: document.querySelector('#h-writing').textContent }));
    ok(`${L}#writing lands on the pieces, now called Work`, r.t >= -2 && r.t < 140 && r.h === (L === '/' ? 'Work' : '작업'), JSON.stringify(r)); }
  await p.close();
};

// One hand for the marks and the spelling (2026-12-26): curly quotes everywhere a reader or a screen reader meets text, US
// spelling, "Frontend" as one word, and Super Agent in Latin letters in Korean too. An inch mark or a quoted UK source would fail here: use ″, or skip it by name
const marks = async () => {
  setPhase('marks');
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
};

// Baze is BAZE in Korean, in capitals (Sean, 2026-12-29): on every page, in every title, alt text, feed and script of the build
const baze = () => {
  const files = fs.readdirSync(ROOT + 'dist', { recursive: true }).filter((f) => /\.(html|txt|xml|js|json|md|webmanifest)$/.test(f)), read = (f) => fs.readFileSync(`${ROOT}dist/${f}`, 'utf8');
  const old = files.filter((f) => read(f).includes('베이즈')), home = read('ko/index.html');
  ok('spelling: Baze is BAZE in Korean, everywhere in the build', files.length > 30 && !old.length && /BAZE의 프로덕트/.test(home), old.slice(0, 8).join());
};

export default async () => {
  baze();
  await links();
  await moved();
  await marks();
};
