// Share cards, all 1200×630 from one template (scripts/og-card.html): the home page (public/og.png, og-ko.png), and in
// public/og/ (Korean in public/og/ko/) every piece, the Baze case study and the two resumes. The words, the drawing, the
// colors and the message come from the site's own sources (imported below), so nothing is typed twice. The fonts are the
// site's: {{fonts}} gets the @font-face rules from src/styles/v2.css, and a small local server over public/ serves them.
// The home page's strip (public/strip/) is drawn here too, from the same parts: a picture per piece, 1200×750, with no words around it,
// and the old screen for the two that change from old to new.
// Run it again whenever a title, a dek, the home claim, or a resume's line or jobs change, or a piece is added. Each run writes what
// the cards say to scripts/og-cards.json, and tests/e2e/screens.mjs and resume.mjs fail when that no longer matches the site.
// Needs `npm ci` and Chrome at /usr/bin/google-chrome: node scripts/og.mjs
import puppeteer from 'puppeteer-core';
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
// Node runs the site's TypeScript as it is; its imports only need the .ts they leave out
registerHooks({ resolve: (id, context, next) => next(/^\.{1,2}\/[^.]+$/.test(id) ? id + '.ts' : id, context) });
const [{ UI }, { forLang }, { resumeFor }, { models }, { CUT }] = await Promise.all(['i18n', 'data/site', 'data/resume', 'lib/model', 'data/strip'].map((f) => import(`../src/${f}.ts`)));

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const front = (md) => {
  const fm = md.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const get = (k) => { const v = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? ''; return /^["'].*["']$/.test(v) ? v.slice(1, -1) : v; };
  return { title: get('title'), dek: get('dek') };
};

// What each card shows: [the picture, the words and colors in it]. The words are taken from the page's own source, and
// go into og-cards.json so the e2e suite can look for them on the page. A screen is a cut of the real picture: file, its
// width on the card, x and y in card px. Only screens with nothing private in them: a preview travels further than a page.
const shot = (file, w, x, y) => `<div class="shot" style="background-image:url(${file});background-size:${w}px auto;background-position:${-x}px ${-y}px"></div>`;
const all = (md, re, n) => { const m = [...md.matchAll(re)]; if (m.length !== n) throw new Error(`${re} found ${m.length}, not ${n}: the piece changed, look at its card again`); return m; };
const ART = {
  home: () => [shot('/work/baze/picker.webp', 1800, 345, 0)],
  baze: () => ['<div class="full" style="background-image:url(/work/baze/decks.webp)"></div>'],
  'the-sheet': (_, md) => { const m = all(md.match(/<figure class="flow">[\s\S]*?<\/figure>/)[0], /<li( class="gh")?>([^<]+)<small[^>]*>([^<]+)<\/small><\/li>/g, 6); return [`<div class="flow">${m.map(([, gh, b, s]) => `<div${gh || ''}><b>${b}</b><span>${s}</span></div>`).join('')}</div>`, m.flatMap((x) => [x[2], x[3]])]; },
  palette: (_, md) => { const m = all(md, /<li style="--c:(#[0-9A-F]{6})">/g, 9); return [`<div class="paints">${m.map((x) => `<i style="background:${x[1]}"></i>`).join('')}</div>`, m.map((x) => x[1])]; },
  'data-model': (lang) => [`<div class="model">${models('<figure class="model"></figure>', lang).match(/<svg class="m-wide"[\s\S]*?<\/svg>/)[0].replace(/viewBox="[^"]*"/, 'viewBox="178 168 700 218" preserveAspectRatio="xMidYMid slice"')}</div>`],
  'redesign-skill': (_, md) => { const m = all(md, /--h:(\d+)px"><span>([^<]+)</g, 2); return [`<div class="screens">${m.map((x) => `<div><b style="height:${x[1] * .8}px">${x[2]}</b><i></i></div>`).join('')}</div>`, m.map((x) => x[2])]; },
  sola: (lang) => { const l = forLang(lang).SOLA_DAY.find((x) => x.t === '09:17'), [ask] = all(l.m, lang === 'ko' ? /밀린 일:.*?\?/g : /Overdue:.*?\?/g, 1)[0]; return [`<div class="msg"><time>${l.t}</time><div><span>${l.who.split(' · ')[0]}</span><q>${esc(ask)}</q></div></div>`, [l.t, ask]]; },
  resume: (r) => { const m = r.experience.map((j) => [j.org, j.role.replace(/ \(.*/, ''), j.when]); return [`<div class="jobs">${m.map(([o, ...x]) => `<div><b>${esc(o)}</b>${x.map((y) => `<span>${esc(y)}</span>`).join('')}</div>`).join('')}</div>`, m.flat()]; },
};

// The home's strip shows these at 325 to 576px wide, so what's in them is drawn bigger. The work fills the picture, edge to edge, with nothing
// around it: the rebrand's new screen, two screens cut from the story's own figure (CUT), and two drawings on the card gray.
// BEFORE is the same spot in the old screen, for the two that change from old to new (src/scripts/strip-play.ts).
const cut = (file, w, [x, y, cw]) => shot(file, w * 1200 / cw, x * 1200 / cw, y * 1200 / cw);
const en = (lang) => (lang === 'ko' ? '' : '-en'), studio = (m) => (lang) => [shot(`/writing/palette/studio-${m}${en(lang)}.webp`, 1560, 352, 70)], calendar = (m) => (lang) => [cut(`/writing/redesign-skill/calendar-${m}${en(lang)}.webp`, 1440, CUT['redesign-skill'].at)];
const BEFORE = { palette: studio('jul'), 'redesign-skill': calendar('before') };
const STRIP = {
  palette: studio('nov'),
  'the-sheet': () => [cut('/writing/the-sheet/board.webp', 2880, CUT['the-sheet'].at)],
  'redesign-skill': calendar('after'),
  sola: ART.sola,
  'data-model': (lang) => [ART['data-model'](lang)[0].replace(/viewBox="[^"]*"/, `viewBox="${CUT['data-model'].at.join(' ')}"`)],
};

const cards = [];
for (const lang of ['en', 'ko']) {
  const ko = lang === 'ko', dir = ko ? 'public/og/ko/' : 'public/og/', src = ko ? 'src/content/writing-ko/' : 'src/content/writing/';
  cards.push({ out: ko ? 'public/og-ko.png' : 'public/og.png', lang, title: UI[lang].v2.claim, art: ART.home()[0] });
  const { BAZE } = forLang(lang);
  cards.push({ out: dir + 'baze.jpg', lang, title: BAZE.title, dek: BAZE.blurb.split(/(?<=\.)\s/)[0], art: ART.baze()[0] });
  for (const f of fs.readdirSync(path.join(root, src)).filter((f) => f.endsWith('.md')).sort()) {
    const slug = f.replace(/\.md$/, ''), md = read(src + f), d = front(md), [art, shows] = ART[slug]?.(lang, md) || [];
    cards.push({ out: dir + slug + '.jpg', lang, title: d.title, ...(art ? { art, shows } : { dek: d.dek }) });
    if (STRIP[slug]) { const [pic, has] = STRIP[slug](lang, md); cards.push({ out: `public/strip/${slug}-${lang}.webp`, lang, strip: true, title: d.title, art: pic, shows: has }); }
    if (BEFORE[slug]) cards.push({ out: `public/strip/${slug}-before-${lang}.webp`, lang, strip: true, title: d.title, art: BEFORE[slug](lang)[0] });
  }
}
for (const [v, f] of [['eng', 'resume'], ['pm', 'resume-pm']]) { const r = resumeFor(v), [art, shows] = ART.resume(r); cards.push({ out: `public/og/${f}.jpg`, lang: 'en', title: r.line, art, shows }); }

// public/ on a local port, plus the card being rendered at /__card
const fonts = (read('src/styles/v2.css').match(/@font-face\{[^}]*\}/g) || []).join('\n'), tpl = read('scripts/og-card.html');
let card = '';
const TYPES = { '.woff2': 'font/woff2', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u === '/__card') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(card); }
  const f = path.join(root, 'public', path.normalize(u).replace(/^(\.\.[/\\])+/, ''));
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(b); });
});
await new Promise((r) => server.listen(0, r));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
let bad = 0;
page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) { bad++; console.error('missing', r.url()); } });
for (const c of cards) {
  const put = { fonts, lang: c.lang, name: UI[c.lang].name, cls: c.strip ? 'strip' : c.art ? '' : 'plain', title: esc(c.title), dek: c.dek ? `<p class="dek">${esc(c.dek)}</p>` : '', art: c.art || '' };
  card = tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => put[k]);
  await page.setViewport({ width: 1200, height: c.strip ? 750 : 630, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:${server.address().port}/__card`, { waitUntil: 'networkidle0', timeout: 60000 });
  // a long title steps down until it fits above the field in two lines, and a dek beside a picture until it fits on one
  const fit = await page.evaluate(async () => {
    await document.fonts.ready;
    const h = document.querySelector('h1'), last = document.querySelector('p.dek') || h, f = document.querySelector('.field').getBoundingClientRect(), room = f.top - 24, strip = document.body.matches('.strip');
    let s = parseFloat(getComputedStyle(h).fontSize);
    if (last !== h && !document.body.matches('.plain')) for (let d = 32; d > 24 && last.getBoundingClientRect().right > 1136; ) last.style.fontSize = (d -= 1) + 'px';
    // a verb the edge would cut goes, with its gap in the line
    for (const r of document.querySelectorAll('.model .verbs rect')) { const b = r.getBoundingClientRect(); if (b.left < 8 || b.right > 1192 || b.top < f.top + 8 || b.bottom > f.bottom - 8) { r.nextElementSibling.remove(); r.remove(); } }
    while (!strip && s > 40 && (last.getBoundingClientRect().bottom > room || h.getBoundingClientRect().height > s * 2.6)) h.style.fontSize = (s -= 2) + 'px';
    const art = document.querySelector('.msg, .jobs, .flow');
    return { s, ok: (strip || (last.getBoundingClientRect().bottom <= room && last.getBoundingClientRect().right <= 1137)) && document.documentElement.scrollWidth <= 1200 && (!art || (art.getBoundingClientRect().bottom <= f.bottom - 20 && [...art.querySelectorAll('*')].every((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === 'inline'))) };
  });
  if (!fit.ok) { bad++; console.error('does not fit', c.out); }
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  fs.mkdirSync(path.dirname(path.join(root, c.out)), { recursive: true });
  await page.screenshot({ path: path.join(root, c.out), ...(c.out.endsWith('.png') ? { type: 'png' } : c.strip ? { type: 'webp', quality: 82 } : { type: 'jpeg', quality: 88 }) });
  console.log(c.out, fit.s, c.title);
}
await browser.close();
server.close();
if (bad) process.exit(1); // before the record, so a bad run can't pass for a good one
fs.writeFileSync(path.join(root, 'scripts/og-cards.json'), JSON.stringify(Object.fromEntries(cards.map((c) => [c.out.replace('public', ''), { title: c.title, dek: c.dek, shows: c.shows }])), null, 1) + '\n');
