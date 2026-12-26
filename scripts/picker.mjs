// The home page's picture: Baze's model picker, captured from baze.co, where it's drawn in HTML and lists what the app has
// that week. Run `node scripts/picker.mjs` when the models in it look old, then `node scripts/og.mjs` (the home card shows it),
// and update the month in the caption (v2.picker.cap in src/i18n.ts, both languages). Needs puppeteer-core and Chrome.
// Nothing is redrawn: baze.co cuts the window off at the bottom of its panel, so that clip is lifted, and that's all.
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const out = path.join(import.meta.dirname, '../public/work/baze/'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// in CSS px of the window: the whole picture, and the part a phone gets (the OpenAI and Claude columns, down to the gap
// after their second-row makers). src/views/Home.astro has the same numbers times SCALE.
const SCALE = 3, FULL = { x: 0, y: 0, width: 763, height: 442 }, PHONE = { x: 146, y: 0, width: 262, height: 375 };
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
for (const [name, c] of [['picker', FULL], ['picker-phone', PHONE]])
  await page.screenshot({ path: `${out}${name}.webp`, type: 'webp', quality: 84, captureBeyondViewport: false, clip: { ...c, x: at.x + c.x, y: at.page + at.y + c.y } });
console.log(at);
await browser.close();
