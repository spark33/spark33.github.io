import puppeteer from 'puppeteer-core'; import fs from 'fs';
const open = async (u) => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--lang=en-US'], headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 2 }); await p.setUserAgent((await b.userAgent()).replace('Headless', '')); await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 30000 }); await new Promise((r) => setTimeout(r, 4500)); return [b, p]; };
const apple = async () => {
  const [b, p] = await open('https://developer.apple.com/help/app-store-connect/reference/app-and-submission-statuses/');
  await p.evaluate(() => { const e = [...document.querySelectorAll('.accordion-item')].find((x) => /^App statuses/.test(x.innerText.trim())); (e.querySelector('button,a,h2,h3,[role=button]') || e).click(); });
  await new Promise((r) => setTimeout(r, 1500));
  const box = await p.evaluate(() => { const g = (e) => { const r = e.getBoundingClientRect(); return [e.innerText.trim().slice(0, 120), r.x, r.y + scrollY, r.width, r.height, e.innerHTML.slice(0, 200)]; };
    return { tr: [...document.querySelectorAll('tr')].filter((e) => e.getBoundingClientRect().height > 0).map(g), li: [...document.querySelectorAll('li p')].filter((e) => /status indicator/.test(e.innerText)).map(g) }; });
  fs.writeFileSync('out/apple.json', JSON.stringify(box, null, 1));
  await p.screenshot({ path: 'out/shots/apple.png', clip: { x: 440, y: 200, width: 800, height: 3000 }, captureBeyondViewport: true }); await b.close();
};
const pol = async () => {
  const [b, p] = await open('https://shopify.dev/docs/api/app-home/polaris-web-components/feedback-and-status-indicators/badge');
  let i = 0;
  for (const f of await p.$$('iframe')) { await f.scrollIntoView(); await new Promise((r) => setTimeout(r, 1500)); const bb = await f.boundingBox();
    if (bb && bb.width > 200) { await f.screenshot({ path: `out/shots/pol${i}.png` }); const c = await f.contentFrame(); fs.appendFileSync('out/pol.txt', i + ' ' + (await c.evaluate(() => document.body.innerHTML.slice(0, 1500))) + '\n\n'); }
    i++; }
  fs.writeFileSync('out/poltext.txt', await p.evaluate(() => document.body.innerText)); await b.close();
};
await Promise.all([apple().catch((e) => console.log('apple', e.message)), pol().catch((e) => console.log('pol', e.message))]);
