// Share cards, all 1200×630 from one template (scripts/og-card.html): the home page (public/og.png, og-ko.png), and in
// public/og/ (Korean in public/og/ko/) every piece, the Baze case study and the two resumes. The words, the drawing, the
// colors and the message come from the site's own sources (imported below), so nothing is typed twice. The fonts are the
// site's: {{fonts}} gets the @font-face rules from src/styles/v2.css, and a small local server over public/ serves them.
// The home page's strip (public/strip/) is drawn here too: a picture per piece, 1200×750. Four are real screens with pen notes
// (src/data/noted.ts), each with a tighter one for phones (984×615), and the same screens without the pen (-bare-), which its motion starts from.
// Run it again whenever a title, a dek, the home claim, or a resume's line or jobs change, or a piece is added. Each run writes what
// the cards say to scripts/og-cards.json, and where the pen went to src/data/strip-pen.json, and tests/e2e/screens.mjs and resume.mjs fail when that no longer matches the site.
// Needs `npm ci` and Chrome at /usr/bin/google-chrome: node scripts/og.mjs
import puppeteer from 'puppeteer-core';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
// Node runs the site's TypeScript as it is; its imports only need the .ts they leave out
registerHooks({ resolve: (id, context, next) => next(/^\.{1,2}\/[^.]+$/.test(id) ? id + '.ts' : id, context) });
const [{ UI }, { forLang }, { resumeFor }, { NOTED, WIDE, PHONE, CARD }, { noted }] = await Promise.all(['i18n', 'data/site', 'data/resume', 'data/noted', 'lib/noted'].map((f) => import(`../src/${f}.ts`)));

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
  'data-model': (lang) => [`<div class="noted" data-on="blue">${noted(NOTED['data-model'].card, lang, CARD)}</div>`, NOTED['data-model'].from[lang]],
  'redesign-skill': (_, md) => { const m = all(md, /--h:(\d+)px"><span>([^<]+)</g, 2); return [`<div class="screens">${m.map((x) => `<div><b style="height:${x[1] * .8}px">${x[2]}</b><i></i></div>`).join('')}</div>`, m.map((x) => x[2])]; },
  sola: (lang) => { const l = forLang(lang).SOLA_DAY.find((x) => x.t === '09:17'), [ask] = all(l.m, lang === 'ko' ? /밀린 일:.*?\?/g : /Overdue:.*?\?/g, 1)[0]; return [`<div class="msg"><time>${l.t}</time><div><span>${l.who.split(' · ')[0]}</span><q>${esc(ask)}</q></div></div>`, [l.t, ask]]; },
  resume: (r) => { const m = r.experience.map((j) => [j.org, j.role.replace(/ \(.*/, ''), j.when]); return [`<div class="jobs">${m.map(([o, ...x]) => `<div><b>${esc(o)}</b>${x.map((y) => `<span>${esc(y)}</span>`).join('')}</div>`).join('')}</div>`, m.flat()]; },
};

// The home's strip shows its pictures at 325 to 576px wide, so what's in them is big. sola's is its message, set in ink on the card gray; the
// other four are real screens with pen notes, drawn at the size they're shown: the pen's line doesn't grow with the type.
const STRIP = { sola: ART.sola };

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
    if (NOTED[slug]) for (const [side, size, end] of [['wide', WIDE, ''], ['phone', PHONE, '-phone']]) for (const bare of ['', '-bare']) {
      const p = NOTED[slug][side], name = `${slug}${bare}-${lang}${end}`;
      cards.push({ out: `public/strip/${name}.webp`, lang, strip: true, size, title: d.title, art: noted(p, lang, size, !!bare), shows: bare ? undefined : NOTED[slug].from[lang], pen: bare ? '' : name });
    }
  }
}
for (const [v, f] of [['eng', 'resume'], ['pm', 'resume-pm']]) { const r = resumeFor(v), [art, shows] = ART.resume(r); cards.push({ out: `public/og/${f}.jpg`, lang: 'en', title: r.line, art, shows }); }

// public/ on a local port, plus the card being rendered at /__card
const faces = read('src/styles/v2.css').match(/@font-face\{[^}]*\}/g) || [], tpl = read('scripts/og-card.html'), kit = read('src/annotate/annotate.css');
// the pen writes at 500, as heavy as the line it draws (annotate.css): the same variable font as the 400
const fonts = [...faces, ...faces.filter((x) => /Shantell/.test(x) && /weight:400/.test(x)).map((x) => x.replace('weight:400', 'weight:500'))].join('\n');
let card = '';
const TYPES = { '.woff2': 'font/woff2', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u.startsWith('/__annotate/')) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(stripTypeScriptTypes(read('src/annotate/' + path.basename(u).replace(/(\.ts)?$/, '.ts')))); }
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

// Where the pen went, for strip-play.ts to draw it again: the middle of each line it drew, in order, and how wide to uncover it. The order is
// the one in noted.ts; a note is its words line by line, then its arrow. In the page; px of the picture.
const PEN = {};
async function trace() {
  const { annotate } = await import('/__annotate/annotate'); document.documentElement.classList.add('still'); annotate(document);
  await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const n = (x) => Math.round(x * 10) / 10, field = document.querySelector('.field').getBoundingClientRect(), lines = []; let fits = true;
  // only the points a curve needs to stay within .3px of where the pen went
  const few = (q) => { const [a, b] = [q[0], q.at(-1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let far = 0, at = 0; q.forEach((p, i) => { const d = l ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l : Math.hypot(p[0] - a[0], p[1] - a[1]); if (d > far) [far, at] = [d, i]; }); return far > .3 && q.length > 2 ? [...few(q.slice(0, at + 1)), ...few(q.slice(at)).slice(1)] : [a, b]; };
  const inside = (l, t, r, b, by) => { if (l < field.left + by || t < field.top + by || r > field.right - by || b > field.bottom - by) fits = false; };
  for (const host of document.querySelectorAll('.noted [data-pen]')) {
   if (host.matches('.n')) for (const c of [...host.childNodes].filter((c) => c.nodeType === 3)) { const r = document.createRange(); r.selectNode(c); const b = r.getBoundingClientRect(), y = n(b.top + b.height / 2); inside(b.left, b.top, b.right, b.bottom, 3); lines.push({ d: `M${n(b.left - 3)} ${y}L${n(b.right + 3)} ${y}`, w: n(parseFloat(getComputedStyle(host).fontSize) * 1.16), long: Math.round(b.width) }); }
   for (const path of host.querySelectorAll('svg.pen path')) {
    const { left, top } = path.ownerSVGElement.getBoundingClientRect();
    // a line is an outline: down one side and back up the other. Halfway between the two is where the pen went
    for (const [, run] of path.getAttribute('d').matchAll(/M([^MaZ]+L[^MaZ]+)Z/g)) {
      const o = run.split('L').map((q) => q.trim().split(' ').map(Number)), half = o.length / 2, mid = [...Array(half)].map((_, i) => [0, 1].map((k) => (o[i][k] + o[o.length - 1 - i][k]) / 2 + [left, top][k]));
      const pts = few(mid); let ms = 0; mid.forEach((q, i) => { if (i) ms += Math.hypot(q[0] - mid[i - 1][0], q[1] - mid[i - 1][1]); });
      for (const [x, y] of mid) inside(x, y, x, y, 2);
      lines.push({ d: 'M' + pts.map((q) => q.map(n).join(' ')).join('L'), w: 5, long: Math.round(ms) }); // the line is 3 at most; wider, and it uncovers what comes next to it
    }
   }
  }
  return { lines, fits };
}
for (const c of cards) {
  const put = { pen: c.size || c.art?.includes('class="noted"') ? kit : '', fonts, lang: c.lang, name: UI[c.lang].name, cls: c.size ? 'strip noted' : c.strip ? 'strip' : c.art ? '' : 'plain', title: esc(c.title), dek: c.dek ? `<p class="dek">${esc(c.dek)}</p>` : '', art: c.art || '' };
  card = tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => put[k]);
  const [w, h] = c.size ?? [1200, c.strip ? 750 : 630], dpr = c.size ? Math.min(3, 1200 / w) : 1;
  await page.setViewport({ width: w, height: h, deviceScaleFactor: dpr });
  await page.goto(`http://localhost:${server.address().port}/__card`, { waitUntil: 'networkidle0', timeout: 60000 });
  // a long title steps down until it fits above the field in two lines, and a dek beside a picture until it fits on one
  const fit = await page.evaluate(async () => {
    await document.fonts.ready;
    const h = document.querySelector('h1'), last = document.querySelector('p.dek') || h, f = document.querySelector('.field').getBoundingClientRect(), room = f.top - 24, strip = document.body.matches('.strip');
    let s = parseFloat(getComputedStyle(h).fontSize);
    if (last !== h && !document.body.matches('.plain')) for (let d = 32; d > 24 && last.getBoundingClientRect().right > 1136; ) last.style.fontSize = (d -= 1) + 'px';
    while (!strip && s > 40 && (last.getBoundingClientRect().bottom > room || h.getBoundingClientRect().height > s * 2.6)) h.style.fontSize = (s -= 2) + 'px';
    const art = document.querySelector('.msg, .jobs, .flow');
    return { s, ok: (strip || (last.getBoundingClientRect().bottom <= room && last.getBoundingClientRect().right <= 1137)) && document.documentElement.scrollWidth <= innerWidth && (!art || (art.getBoundingClientRect().bottom <= f.bottom - 20 && [...art.querySelectorAll('*')].every((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === 'inline'))) };
  });
  if (!fit.ok) { bad++; console.error('does not fit', c.out); }
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (put.pen && c.pen !== '') {
    const p = await page.evaluate(trace); if (c.pen) PEN[c.pen] = p;
    if (!p.fits) { bad++; console.error('the pen runs off the picture', c.out); }
  }
  fs.mkdirSync(path.dirname(path.join(root, c.out)), { recursive: true });
  await page.screenshot({ path: path.join(root, c.out), ...(c.out.endsWith('.png') ? { type: 'png' } : c.strip ? { type: 'webp', quality: 76 } : { type: 'jpeg', quality: 88 }) });
  console.log(c.out, fit.s, c.title);
}
await browser.close();
server.close();
if (bad) process.exit(1); // before the record, so a bad run can't pass for a good one
fs.writeFileSync(path.join(root, 'scripts/og-cards.json'), JSON.stringify(Object.fromEntries(cards.filter((c) => !/-bare-|-phone/.test(c.out)).map((c) => [c.out.replace('public', ''), { title: c.title, dek: c.dek, shows: c.shows }])), null, 1) + '\n');
fs.writeFileSync(path.join(root, 'src/data/strip-pen.json'), '{\n' + Object.entries(PEN).map(([k, { lines }]) => `${JSON.stringify(k)}: ${JSON.stringify(lines)}`).join(',\n') + '\n}\n');
