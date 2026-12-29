// The case study's picture of Baze's model picker, captured from baze.co, where it's drawn in HTML and lists what the app has
// that week. Run `node scripts/picker.mjs` when the models in it look old, then `node scripts/translate-shots.mjs case-picker`
// (the English page's copy; check that its boxes still sit on the words) and `node scripts/og.mjs` (the home card shows it),
// and update the month in the caption (v2.picker.cap in src/i18n.ts, both languages). Needs puppeteer-core and Chrome.
// Nothing is redrawn: baze.co cuts the window off at the bottom of its panel, so that clip is lifted, and that's all.
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const out = path.join(import.meta.dirname, '../public/work/baze/'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// in CSS px, from inside the window's own 1px line (the page draws the frame): the whole picture, and the part a phone gets
// (the OpenAI and Claude columns, down to the gap after Grok 4.6 and Gemma 4). src/views/Home.astro has the same numbers times SCALE.
const SCALE = 3, FULL = { x: 0, y: 0, width: 761, height: 441 }, PHONE = { x: 145, y: 0, width: 262, height: 374 };
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: SCALE });
await page.goto('https://baze.co/en/', { waitUntil: 'load', timeout: 30000 });
await sleep(1500);
for (let i = 0; i < 8; i++) { await page.mouse.wheel({ deltaY: 240 }); await sleep(500); } // it opens as you scroll to it
await page.evaluate(() => { const e = document.querySelector('.app__window'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 460);
  for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { a.style.overflow = 'visible'; a.style.clipPath = 'none'; } });
await sleep(2500);
const at = await page.evaluate(() => { const r = document.querySelector('.app__window').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, page: scrollY }; });
if (at.y < 80 || at.y + FULL.height > 1100 || Math.abs(at.w - 763.8) > 1) throw new Error('baze.co has changed, look at the picture again: ' + JSON.stringify(at));
const px = (v) => Math.ceil((v + 1) * SCALE) / SCALE;
const shot = await page.screenshot({ type: 'png', encoding: 'base64', captureBeyondViewport: false, clip: { ...FULL, x: px(at.x), y: px(at.page + at.y) } });
// both files are cut from that one shot, so they match to the pixel
await page.goto('about:blank');
for (const [name, c] of [['picker', FULL], ['picker-phone', PHONE]]) {
  const b64 = await page.evaluate(async (src, [x, y, w, h]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode();
    const v = document.createElement('canvas'); v.width = w; v.height = h; v.getContext('2d').drawImage(i, -x, -y); return v.toDataURL('image/webp', .86).split(',')[1]; }, shot, [c.x, c.y, c.width, c.height].map((n) => n * SCALE));
  fs.writeFileSync(`${out}${name}.webp`, Buffer.from(b64, 'base64'));
}
console.log(at);
await browser.close();
