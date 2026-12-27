import fs from 'node:fs';
import { B, EN, KO, sleep, ok, mk } from '../helpers.mjs';

// On paper (2026-12-26): each page saved as a PDF from the top, nothing scrolled first. The words are read back out with their boxes
// (pdftotext), so a caption that lands on the text, a word cut by the page's edge or a page left almost empty shows up
export default async () => {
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
  // from a phone the home's picture is its tall phone cut, once taller than a page: it left one blank, ran over two and covered its caption
  for (const path of ['/', '/ko/']) { const p = await mk({ w: 390, h: 844, mobile: true }); await p.goto(B + path, { waitUntil: 'networkidle0' });
    await p.evaluate(async () => { const im = [...document.querySelectorAll('main img')]; im.forEach((i) => (i.loading = 'eager')); await Promise.race([Promise.all(im.map((i) => i.decode().catch(() => 0))), new Promise((r) => setTimeout(r, 5000))]); });
    const pages = words(await p.pdf({ format: 'letter', printBackground: false })), hit = pages.flatMap((x) => clash(x.words)), thin = pages.slice(1, -1).filter((x) => x.words.length < 4).length;
    ok(`print from a phone ${path}: no words on top of each other, no page left empty`, !hit.length && !thin, JSON.stringify({ pages: pages.length, hit: hit.slice(0, 5), thin })); await p.close(); }
  const p = await mk({ w: 1440, h: 900 }); await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
  const had = await p.evaluate(() => ['.snav .links', '.keep', '.pfoot', '.vplay', 'svg.pen'].filter((s) => !document.querySelector(s))); await p.emulateMediaType('print');
  const m = await p.evaluate(() => { const see = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).length, foot = getComputedStyle(document.querySelector('.site-foot .mail')).color;
    return { gone: ['.snav .links', '.keep', '.pfoot', '.vplay', 'svg.pen'].filter(see), foot, notes: [see('.post .sn'), document.querySelectorAll('.post .sn').length] }; });
  ok('print: only screen parts are gone, the email is ink, every margin note is there', !had.length && !m.gone.length && m.foot === 'rgb(17, 17, 17)' && m.notes[0] === m.notes[1] && m.notes[0] > 0, JSON.stringify(m));
  // the drawn marks have their plain version: a struck word is struck, a highlight is a flat fill
  await p.emulateMediaType('screen'); await p.goto(B + '/writing/sola/', { waitUntil: 'networkidle0' }); await p.emulateMediaType('print');
  const plain = await p.evaluate(() => [...document.querySelectorAll('.post [data-pen^=strike], .post [data-pen^=highlight]')].map((x) => { const c = getComputedStyle(x); return x.dataset.pen.startsWith('strike') ? /line-through/.test(c.textDecorationLine) : c.backgroundColor !== 'rgba(0, 0, 0, 0)'; }));
  ok('print: the drawn marks have their plain version', plain.length >= 2 && plain.every(Boolean), JSON.stringify(plain));
  await p.close();
};
