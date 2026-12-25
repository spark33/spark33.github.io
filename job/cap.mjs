// the four references at the width of one board cell, 3x
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const open = async (u, w) => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--lang=en-US'], headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: w, height: 1000, deviceScaleFactor: 3 }); await p.setUserAgent((await b.userAgent()).replace('Headless', '')); await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 30000 }); await new Promise((r) => setTimeout(r, 4500)); return [b, p]; };
const J = {
  github: async () => { for (const org of ['Shopify', 'huggingface']) { const [b, p] = await open(`https://github.com/orgs/${org}/repositories`, 508);
    const r = await p.evaluate(() => [...document.querySelectorAll('li')].filter((e) => /\bPublic\b/.test(e.innerText)).slice(0, 7).map((e) => { const r = e.getBoundingClientRect(); return [e.innerText.slice(0, 40), r.x, r.y + scrollY, r.width, r.height]; }));
    fs.writeFileSync(`out/github-${org}.json`, JSON.stringify(r, null, 1)); await p.screenshot({ path: `out/shots/github-${org}.png`, clip: { x: 0, y: r[0][2] - 4, width: 508, height: 800 }, captureBeyondViewport: true }); await b.close(); } },
  hf: async () => { const [b, p] = await open('https://huggingface.co/spaces', 508);
    const r = await p.evaluate(() => [...document.querySelectorAll('article')].slice(0, 12).map((e) => { const r = e.getBoundingClientRect(); return [e.innerText.slice(0, 40), r.x, r.y + scrollY, r.width, r.height]; }));
    fs.writeFileSync('out/hf.json', JSON.stringify(r, null, 1)); await p.screenshot({ path: 'out/shots/hf.png', clip: { x: 0, y: r[0][2] - 8, width: 508, height: 2000 }, captureBeyondViewport: true }); await b.close(); },
  apple: async () => { const [b, p] = await open('https://developer.apple.com/help/app-store-connect/reference/app-and-submission-statuses/', 540);
    await p.evaluate(() => { const e = [...document.querySelectorAll('.accordion-item')].find((x) => /^App statuses/.test(x.innerText.trim())); e.classList.remove('collapsed'); e.classList.add('expanded');
      for (const x of e.querySelectorAll('*')) { const c = getComputedStyle(x); if (c.overflow === 'hidden' || c.maxHeight !== 'none' || c.visibility === 'hidden' || c.opacity === '0') { x.style.maxHeight = 'none'; x.style.height = 'auto'; x.style.visibility = 'visible'; x.style.opacity = 1; x.style.overflow = 'visible'; } } });
    await new Promise((r) => setTimeout(r, 1200));
    const r = await p.evaluate(() => [...document.querySelectorAll('li p, tr')].filter((e) => /status indicator|Rejected|Ready for Dis|In Review/.test(e.innerText)).slice(0, 14).map((e) => { const r = e.getBoundingClientRect(); return [e.innerText.slice(0, 50), r.x, r.y + scrollY, r.width, r.height]; }));
    fs.writeFileSync('out/apple.json', JSON.stringify(r, null, 1)); await p.screenshot({ path: 'out/shots/apple.png', clip: { x: 0, y: r[0][2] - 60, width: 540, height: 3300 }, captureBeyondViewport: true }); await b.close(); },
  polaris: async () => { const [b, p] = await open('https://shopify.dev/docs/api/app-home/polaris-web-components/feedback-and-status-indicators/badge', 1280); let i = 0;
    for (const f of await p.$$('iframe')) { await f.scrollIntoView(); await new Promise((r) => setTimeout(r, 1200)); const bb = await f.boundingBox(); if (bb && bb.width > 200) await f.screenshot({ path: `out/shots/pol${i}.png` }); i++; } await b.close(); },
};
await Promise.all(Object.entries(J).map(([n, f]) => f().then(() => console.log(n, 'ok')).catch((e) => console.log(n, e.message))));
