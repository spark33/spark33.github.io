import puppeteer from 'puppeteer-core';
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const open = () => puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const chat = async (w, h) => {
  const b = await open(), p = await b.newPage(), hits = [];
  p.on('response', async (r) => {
    if (!/\.js(\?|$)/.test(r.url())) return;
    const t = await r.text().catch(() => ''), m = t.match(/@lg-chat\/[a-z-]+|lg-chat-[a-z_-]+|lg-message[a-z_-]*|mongodb-chatbot-ui/g);
    if (m) hits.push([r.url().split('/').pop().slice(0, 60), [...new Set(m)].slice(0, 25)]);
  });
  try {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
    await p.goto('https://www.mongodb.com/docs/', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(6000);
    await p.evaluate(() => { [...document.querySelectorAll('button')].filter((x) => /MongoDB Assistant/.test(x.innerText || x.ariaLabel) && x.getBoundingClientRect().width > 0).pop()?.click(); });
    await S(4000);
    await p.screenshot({ path: `out/shots/chat-${w}-open.png` });
    const box = () => p.evaluate(() => { const m = document.querySelector('[data-lgid="lg-modal"]') || document.querySelector('[role=dialog]'), r = m?.getBoundingClientRect(); return { at: r && [r.x, r.y, r.width, r.height].map(Math.round), html: m?.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/leafygreen-ui-/g, '').slice(0, 2500) }; });
    const o = await box(); console.log('box', w, JSON.stringify(o.at)); if (w > 1000) console.log('html', o.html);
    await p.evaluate(() => { [...document.querySelectorAll('button,[role=option]')].find((x) => /deploy a free cluster/.test(x.innerText))?.click(); });
    await S(14000);
    await p.screenshot({ path: `out/shots/chat-${w}-answer.png` });
    console.log('ids', w, JSON.stringify(await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-lgid]')].map((e) => e.dataset.lgid))])));
  } catch (e) { console.log('ERR chat', w, e.message); }
  console.log('js', w, JSON.stringify(hits)); await b.close().catch(() => {});
};
const table = async () => {
  const b = await open();
  await Promise.all([900, 1080, 1200].map(async (w) => {
    const p = await b.newPage();
    try {
      await p.setViewport({ width: w, height: 1100, deviceScaleFactor: 2 });
      await p.goto('https://www.mongodb.design/component/table/live-example', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(8000);
      await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /Expand row/.test(e.ariaLabel || ''))?.click()); await S(1500);
      await p.evaluate(() => scrollTo(0, 0));
      console.log('table', w, JSON.stringify(await p.evaluate(() => { const t = document.querySelector('table'), r = (e) => { const x = e.getBoundingClientRect(); return [x.x, x.y, x.width, x.height].map(Math.round); }; return { t: r(t), th: [...t.querySelectorAll('th')].map(r), rows: [...t.querySelectorAll('tr')].map((e) => r(e)[1]) }; })));
      await p.screenshot({ path: `out/shots/table-${w}.png` });
    } catch (e) { console.log('ERR table', w, e.message); }
  }));
  await b.close();
};
await Promise.all([chat(640, 900), chat(1280, 1000), table()]);
