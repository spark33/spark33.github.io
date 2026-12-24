// Share cards: the site card (public/og.png from scripts/og.html, public/og-ko.png from scripts/og-ko.html) and every
// piece in both languages (public/og/<slug>.jpg, public/og/ko/<slug>.jpg; scripts/og-post.html with the title, dek and
// lens), all 1200×630. The templates use the site's own fonts: their {{fonts}} gets the @font-face rules from
// src/styles/v2.css, and the cards are loaded from a small local server over public/ so /fonts/v2/... resolves. Run it again whenever a
// title or dek changes, or a piece is added (tests/e2e.mjs fails if a piece has no card). Needs puppeteer-core and
// Chrome at /usr/bin/google-chrome, so run it on CI (the bot's offload job): node scripts/og.mjs
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const fonts = (fs.readFileSync(path.join(root, 'src/styles/v2.css'), 'utf8').match(/@font-face\{[^}]*\}/g) || []).join('\n');
const fill = (html) => html.replaceAll('{{fonts}}', fonts);
const tpl = fill(fs.readFileSync(path.join(root, 'scripts/og-post.html'), 'utf8'));
// public/ on a local port, plus the card being rendered at /__card
let card = '';
const TYPES = { '.woff2': 'font/woff2', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u === '/__card') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(card); }
  const f = path.join(root, 'public', path.normalize(u).replace(/^(\.\.[/\\])+/, ''));
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(b); });
});
await new Promise((r) => server.listen(0, r));
const CARD = `http://localhost:${server.address().port}/__card`;
const show = async (html) => { card = html; await page.goto(CARD, { waitUntil: 'networkidle0', timeout: 60000 }); await page.evaluate(async () => { await document.fonts.ready; }); };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const front = (file) => {
  const fm = fs.readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const get = (k) => { const v = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? ''; return /^["'].*["']$/.test(v) ? v.slice(1, -1) : v; };
  return { title: get('title'), dek: get('dek'), lens: get('lens') };
};
const LANGS = {
  en: { dir: 'src/content/writing', out: 'public/og', name: 'Sean Park', tag: (l) => `Writing · ${l}` },
  ko: { dir: 'src/content/writing-ko', out: 'public/og/ko', name: '박상현', tag: (l) => `글 · ${l}` },
};

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
for (const [lang, L] of Object.entries(LANGS)) {
  fs.mkdirSync(path.join(root, L.out), { recursive: true });
  for (const f of fs.readdirSync(path.join(root, L.dir)).filter((f) => f.endsWith('.md'))) {
    const slug = f.replace(/\.md$/, ''), d = front(path.join(root, L.dir, f));
    const html = tpl.replaceAll('{{lang}}', lang).replaceAll('{{name}}', L.name).replaceAll('{{title}}', esc(d.title))
      .replaceAll('{{dek}}', esc(d.dek)).replaceAll('{{tag}}', esc(L.tag(d.lens)));
    await show(html);
    await page.evaluate(async () => {
      // a long title steps down until the title and dek fit above the footer
      const h = document.querySelector('h1'), dek = document.querySelector('p'), room = document.querySelector('.foot').offsetTop - 28;
      for (let s = 76; dek.getBoundingClientRect().bottom > room && s > 52; ) h.style.fontSize = (s -= 4) + 'px';
    });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const out = path.join(root, L.out, slug + '.jpg');
    await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
    console.log(out.replace(root + '/', ''), d.title);
  }
}
// The site cards, EN and KO, from static templates.
for (const [tplf, out] of [['og.html', 'public/og.png'], ['og-ko.html', 'public/og-ko.png']]) {
  await show(fill(fs.readFileSync(path.join(root, 'scripts', tplf), 'utf8')));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: path.join(root, out), type: 'png' });
  console.log(out);
}
await browser.close();
server.close();
