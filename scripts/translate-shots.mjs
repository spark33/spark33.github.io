// The English version of a Korean screen in a piece: the same capture with the words on it translated, which an English page shows
// first (src/lib/figures.ts, data-en). Run `node scripts/translate-shots.mjs [name…]` after changing translate-shots.json; it writes
// <file>-en.webp and notes in translate-shots.lock.json which words each file was
// drawn from, so the tests catch a picture that is older than its words. Needs puppeteer-core and Chrome.
// Only words change: each box is filled with the color already behind it, and the translation is set in the color the Korean had. Nothing is
// moved, added or unblurred, and words too small to read in the capture itself stay as they are. A box is [x, y, width, height, words, options] in the capture's px; ["tag", …] is a task's small release tag.
// Options: s size, b weight, a align, clip "top" for a line the capture itself cuts, g the ground when it can't be read off the box, c the words' color when something
// else in the box is stronger, strike a line through the words, hl [top, height, r, g, b] a marker line behind the words, as long as they are. pad px cleared around the box too, for the faint noise a JPEG leaves around letters.
// it: slanted. **Words** between double stars are set bold, one line to a box.
// v: the ground fades from top to bottom, so the box is filled with a fade between the colors of its first and last rows.
// h: the ground fades at a slant, so each column of the box is filled with a fade between its own top and bottom, which have to be clear of words.
// runs: the same words cut into pieces, [words, color, weight], for a line in more than one color; [from, to] is a color that fades along its piece.
// On a capture: small also writes <file>-en-<small>.webp (data-small),
// q is the quality, when .88 makes a file much bigger than the original;
// lossless is for one so small that compression would show. The run fails when words don't fit their box.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const pub = path.join(import.meta.dirname, '../public/'), all = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'translate-shots.json'), 'utf8'));
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all);
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
let bad = 0;
const lockFile = path.join(import.meta.dirname, 'translate-shots.lock.json'), lock = fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, 'utf8')) : {};
const sha = (x) => crypto.createHash('sha256').update(x).digest('hex').slice(0, 16);
for (const name of names) {
  const shot = all[name], file = pub + shot.file, page = await browser.newPage();
  await page.setContent(`<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;700&family=JetBrains+Mono:wght@700&display=block"><body style="margin:0"><canvas></canvas>`, { waitUntil: 'networkidle0' });
  const res = await page.evaluate(async (src, shot) => {
    const q = shot.lossless ? 1 : shot.q || .88, im = new Image(); im.src = src; await im.decode();
    const c = document.querySelector('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = im.naturalWidth; c.height = im.naturalHeight; x.drawImage(im, 0, 0);
    const family = { Pretendard: '"Pretendard Variable"', Lexend: 'Lexend' }[shot.font], fails = [];
    await Promise.all([400, 600, 700].flatMap((w) => [family, '"JetBrains Mono"'].map((f) => document.fonts.load(`${w} 14px ${f}`, 'Aa1·→⇧“'))));
    for (const b of shot.boxes) {
      const tag = b[0] === 'tag', [bx, by, w, h, words, o = {}] = tag ? b.slice(1) : b;
      const d = x.getImageData(bx, by, w, h).data, n = new Map(); let bg, top = 0;
      for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 2) + ',' + (d[i + 1] >> 2) + ',' + (d[i + 2] >> 2), e = n.get(k) || [0, 0, 0, 0]; e[0]++; for (let j = 0; j < 3; j++) e[j + 1] += d[i + j]; n.set(k, e); if (e[0] > top) { top = e[0]; bg = e; } }
      const ground = o.g || bg.slice(1).map((v) => Math.round(v / bg[0]));
      // the words' own color: the average of the pixels farthest from the ground
      const far = []; for (let i = 0; i < d.length; i += 4) far.push([Math.hypot(d[i] - ground[0], d[i + 1] - ground[1], d[i + 2] - ground[2]), i]);
      far.sort((p, q) => q[0] - p[0]); const best = far.slice(0, Math.max(4, far.length * .003 | 0)), ink = [0, 1, 2].map((j) => Math.round(best.reduce((s, [, i]) => s + d[i + j], 0) / best.length));
      x.fillStyle = `rgb(${ground})`; const p = o.pad || 0; x.fillRect(bx - p, by - p, w + 2 * p, h + 2 * p);
      if (o.v) { const row = (j) => [0, 1, 2].map((c) => { let n = 0; for (let k = 0; k < w; k++) n += d[(j * w + k) * 4 + c]; return Math.round(n / w); }), g = x.createLinearGradient(0, by, 0, by + h); g.addColorStop(0, `rgb(${row(0)})`); g.addColorStop(1, `rgb(${row(h - 1)})`); x.fillStyle = g; x.fillRect(bx, by, w, h); }
      if (o.h) { const near = (k, j) => [0, 1, 2].map((c) => { let n = 0, m = 0; for (let q = Math.max(0, k - 4); q <= Math.min(w - 1, k + 4); q++) for (const r of [j, j + 1]) { n += d[(r * w + q) * 4 + c]; m++; } return Math.round(n / m); });
        for (let k = 0; k < w; k++) { const g = x.createLinearGradient(0, by, 0, by + h); g.addColorStop(0, `rgb(${near(k, 0)})`); g.addColorStop(1, `rgb(${near(k, h - 2)})`); x.fillStyle = g; x.fillRect(bx + k, by, 1, h); } }
      x.save(); x.beginPath(); x.rect(bx, by, w, h); x.clip();
      const size = o.s || (tag ? 11 : shot.size), align = o.a || (tag ? 'center' : shot.align || 'left'), lines = words.split('\n');
      const face = (b) => `${o.it ? 'italic ' : ''}${b} ${size}px ${family}`; // **words** are set bold; it: slanted
      x.font = `${o.it ? 'italic ' : ''}${o.b || (tag ? 700 : 400)} ${size}px ${tag ? '"JetBrains Mono"' : family}`; x.textBaseline = 'alphabetic'; x.textAlign = align;
      const cap = size * .72, lh = h / lines.length;
      if (o.strike) { x.fillStyle = `rgb(${o.c || ink})`; x.fillRect(bx + 2, by + (h >> 1), x.measureText(words).width, 1); }
      if (o.hl) { x.fillStyle = `rgb(${o.hl.slice(2)})`; x.fillRect(bx + 2, o.hl[0], x.measureText(words).width, o.hl[1]); }
      x.fillStyle = `rgb(${o.c || ink})`;
      if (o.runs) { let at = bx + 2;
        for (const [t, c, b] of o.runs) { x.font = face(b || o.b || 400); const tw = x.measureText(t).width; let f = `rgb(${c || o.c || ink})`;
          if (Array.isArray(c?.[0])) { f = x.createLinearGradient(at, 0, at + tw, 0); c.forEach((q, i) => f.addColorStop(i, `rgb(${q})`)); }
          x.fillStyle = f; x.fillText(t, at, by + (h + cap) / 2); at += tw; }
        if (at > bx + w) fails.push(`${words}: ${Math.round(at - bx)} in ${w}`); x.restore(); continue; }
      lines.forEach((t, i) => {
        if (t.includes('**')) {
          const runs = t.split('**').map((s, k) => [s, face(k % 2 ? 700 : 400)]); let at = bx + 2;
          for (const [s, f] of runs) { x.font = f; x.fillText(s, at, by + lh * i + (lh + cap) / 2); at += x.measureText(s).width; }
          if (at > bx + w) fails.push(`${t}: ${Math.round(at - bx)} in ${w}`); return;
        }
        const tw = x.measureText(t).width; if (tw > w - (align === 'center' ? 2 : 2) + .5 && !/^R30 out$/.test(t)) fails.push(`${t}: ${Math.round(tw)} in ${w}`);
        const y = o.clip === 'top' ? by + h - 2 : by + lh * i + (lh + cap) / 2;
        x.fillText(t, align === 'center' ? bx + w / 2 : align === 'right' ? bx + w - 2 : bx + 2, y);
      });
      x.restore();
    }
    const out = { all: c.toDataURL('image/webp', q).split(',')[1], fails };
    if (shot.small) { const v = document.createElement('canvas'), k = shot.small / c.width; v.width = shot.small; v.height = Math.round(c.height * k); const g = v.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, v.width, v.height); out.small = v.toDataURL('image/webp', .88).split(',')[1]; }
    return out;
  }, `data:image/${/webp$/.test(file) ? 'webp' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`, shot);
  const stem = file.replace(/\.\w+$/, '-en');
  fs.writeFileSync(stem + '.webp', Buffer.from(res.all, 'base64'));
  if (res.small) fs.writeFileSync(`${stem}-${shot.small}.webp`, Buffer.from(res.small, 'base64'));
  lock[name] = { words: sha(JSON.stringify(shot)), all: sha(Buffer.from(res.all, 'base64')), ...(res.small && { small: sha(Buffer.from(res.small, 'base64')) }) };
  if (res.fails.length) { bad += res.fails.length; console.log(name, 'does not fit:', res.fails.join(' | ')); } else console.log(name, 'ok');
  await page.close();
}
fs.writeFileSync(lockFile, JSON.stringify(lock, null, 1) + '\n');
await browser.close();
process.exit(bad ? 1 : 0);
