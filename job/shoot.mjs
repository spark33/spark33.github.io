import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
const H = process.env.H, S = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
// the places block on About; 1x, whole block, plus a sheet of everything so one look is enough
await Promise.all([['en', 1440], ['ko', 1440], ['en', 1200], ['en', 1024], ['en', 768], ['en', 390], ['ko', 390]].map(async ([l, w]) => {
  const p = await b.newPage(); await p.setViewport({ width: w, height: 1000, deviceScaleFactor: w < 500 ? 2 : 1, isMobile: w < 800, hasTouch: w < 800 });
  await p.evaluateOnNewDocument((H) => { localStorage.setItem('sp-preview', H); sessionStorage.setItem('sp-intro', '1'); }, H);
  await p.goto('http://localhost:4321' + (l === 'ko' ? '/ko' : '') + '/about/?still=1', { waitUntil: 'networkidle0' });
  await p.evaluate(async () => { for (const i of document.querySelectorAll('main img')) { i.loading = 'eager'; await i.decode().catch(() => 0); } await document.fonts.ready; }); await S(300);
  const c = await p.evaluate(() => { const r = document.querySelector('#places').getBoundingClientRect(); return { x: 0, y: r.top + scrollY - 40, width: innerWidth, height: r.height + 80 }; });
  await p.screenshot({ path: `out/shots/places-${l}-${w}.png`, clip: c, captureBeyondViewport: true }); await p.close(); console.log(l, w, JSON.stringify(c));
}));
await b.close();
const sheet = async (names, out, h) => { const im = await Promise.all(names.map((n) => sharp(`out/shots/${n}.png`).resize({ height: h, fit: 'inside' }).toBuffer({ resolveWithObject: true }))); let x = 0; const comp = im.map((i) => { const c = { input: i.data, left: x, top: 0 }; x += i.info.width + 16; return c; }); await sharp({ create: { width: x, height: h, channels: 3, background: '#f0f' } }).composite(comp).jpeg({ quality: 85 }).toFile(`out/shots/${out}.jpg`); };
await sheet(['places-en-1200', 'places-en-1024', 'places-en-768'], 'sheet-mid', 1500);
await sheet(['places-en-390', 'places-ko-390'], 'sheet-phone', 1900);
for (const l of ['en', 'ko']) await sharp(`out/shots/places-${l}-1440.png`).jpeg({ quality: 88 }).toFile(`out/shots/wide-${l}.jpg`);
