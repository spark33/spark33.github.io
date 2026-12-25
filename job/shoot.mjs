import { chromium, webkit, firefox } from 'playwright';
import sharp from 'sharp';
const H = process.env.H, S = (ms) => new Promise((r) => setTimeout(r, ms)), O = 'out/shots/';
const B = { chromium: await chromium.launch({ channel: 'chrome' }), webkit: await webkit.launch(), firefox: await firefox.launch() };
const shot = async (eng, port, l, w, open) => {
  const n = `${port === 4322 ? 'before' : eng}-${l}-${w}${open ? '-open' + open : ''}`;
  const c = await B[eng].newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: w < 500 ? 2 : 1, ...(eng !== 'firefox' && w < 800 ? { isMobile: true, hasTouch: true } : {}) });
  await c.addInitScript((H) => { localStorage.setItem('sp-preview', H); sessionStorage.setItem('sp-intro', '1'); }, H);
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('PAGEERROR', n, e.message));
  await p.goto(`http://localhost:${port}${l === 'ko' ? '/ko' : ''}/about/?still=1`, { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (const i of document.querySelectorAll('main img')) { i.loading = 'eager'; await i.decode().catch(() => 0); } await document.fonts.ready; }); await S(300);
  if (open) { await p.locator('.pair a').nth(open - 1).click(); await S(900); await p.screenshot({ path: O + n + '.png' }); }
  else { const h = await p.evaluate(() => { const e = document.querySelector('#places'); const r = e.getBoundingClientRect(); return { y: r.top + scrollY - 40, height: r.height + 80, over: document.documentElement.scrollWidth - innerWidth }; });
    const f = await p.screenshot({ fullPage: true }); const k = w < 500 ? 2 : 1; await sharp(f).extract({ left: 0, top: Math.round(h.y * k), width: w * k, height: Math.round(h.height * k) }).toFile(O + n + '.png'); console.log(n, JSON.stringify(h)); }
  await c.close(); };
const jobs = [['chromium', 4321, 'en', 1440], ['chromium', 4321, 'ko', 1440], ['chromium', 4322, 'en', 1440], ['chromium', 4322, 'en', 390], ['chromium', 4321, 'en', 1320], ['chromium', 4321, 'en', 1200], ['chromium', 4321, 'en', 768], ['chromium', 4321, 'en', 390], ['chromium', 4321, 'ko', 390],
  ['chromium', 4321, 'en', 1440, 1], ['chromium', 4321, 'ko', 1440, 2], ['chromium', 4321, 'en', 390, 1], ['chromium', 4321, 'ko', 390, 2], ['webkit', 4321, 'en', 1440], ['webkit', 4321, 'en', 390], ['firefox', 4321, 'en', 1440]];
for (const j of jobs) await shot(...j).catch((e) => console.log('ERR', j.join(), e.message.slice(0, 300)));
for (const b of Object.values(B)) await b.close();
const sheet = async (names, out, h) => { const im = await Promise.all(names.map((n) => sharp(O + n + '.png').resize({ height: h, fit: 'inside' }).toBuffer({ resolveWithObject: true }))); let x = 0; const comp = im.map((i) => { const c = { input: i.data, left: x, top: 0 }; x += i.info.width + 16; return c; }); await sharp({ create: { width: x, height: h, channels: 3, background: '#d0d' } }).composite(comp).jpeg({ quality: 85 }).toFile(O + out + '.jpg'); };
await sheet(['chromium-en-1200', 'chromium-en-768'], 'mid', 1500);
await sheet(['chromium-en-390', 'chromium-ko-390', 'webkit-en-390'], 'phone', 1900);
await sheet(['chromium-en-1440-open1', 'chromium-ko-1440-open2', 'chromium-en-390-open1', 'chromium-ko-390-open2'], 'open', 800);
for (const n of ['chromium-en-1440', 'chromium-ko-1440', 'chromium-en-1320', 'webkit-en-1440', 'firefox-en-1440']) await sharp(O + n + '.png').jpeg({ quality: 88 }).toFile(O + n + '.jpg');
// compare.png: before | after, desktop above phone
const lab = (t, w) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="56"><rect width="100%" height="100%" fill="#fff"/><text x="24" y="37" font-family="Helvetica, Arial, sans-serif" font-size="24" font-weight="700" fill="#222">${t}</text></svg>`);
const row = async (names, h0) => { const im = []; for (const n of names) im.push(await sharp(O + n + '.png').toBuffer({ resolveWithObject: true })); return im; };
const [bd, ad, bp, ap] = await row(['before-en-1440', 'chromium-en-1440', 'before-en-390', 'chromium-en-390']);
const ph = async (i) => sharp(i.data).resize({ width: 390 }).toBuffer({ resolveWithObject: true }); const bp1 = await ph(bp), ap1 = await ph(ap);
const g = 40, cw = 1440, W = cw * 2 + g * 3, h1 = Math.max(bd.info.height, ad.info.height);
await sharp({ create: { width: W, height: 56 + h1 + g, channels: 3, background: '#e4e4e4' } }).composite([{ input: lab('Before', cw), left: g, top: 0 }, { input: lab('After', cw), left: g * 2 + cw, top: 0 }, { input: bd.data, left: g, top: 56 }, { input: ad.data, left: g * 2 + cw, top: 56 }]).png().toFile(O + 'desk.png');
await sharp({ create: { width: 390 * 2 + g * 3, height: 56 + Math.max(bp1.info.height, ap1.info.height) + g, channels: 3, background: '#e4e4e4' } }).composite([{ input: lab('Before, phone', 390), left: g, top: 0 }, { input: lab('After, phone', 390), left: g * 2 + 390, top: 0 }, { input: bp1.data, left: g, top: 56 }, { input: ap1.data, left: g * 2 + 390, top: 56 }]).png().toFile(O + 'phonecmp.png');
const d = await sharp(O + 'desk.png').resize({ width: 2000 }).toBuffer({ resolveWithObject: true }), f = await sharp(O + 'phonecmp.png').resize({ height: d.info.height, fit: 'inside' }).toBuffer({ resolveWithObject: true });
await sharp({ create: { width: d.info.width + f.info.width, height: d.info.height, channels: 3, background: '#e4e4e4' } }).composite([{ input: d.data, left: 0, top: 0 }, { input: f.data, left: d.info.width, top: 0 }]).png({ palette: true, quality: 90 }).toFile(O + 'compare.png');
