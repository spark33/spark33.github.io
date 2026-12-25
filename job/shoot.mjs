import puppeteer from 'puppeteer-core';
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const open = () => puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const chat = async (w, h) => {
  const b = await open(), p = await b.newPage(), n = `chat-${w}x${h}`;
  try {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 3 });
    await p.goto('https://www.mongodb.com/docs/', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(6000);
    await p.evaluate(() => { [...document.querySelectorAll('button')].filter((x) => /MongoDB Assistant/.test(x.innerText || x.ariaLabel) && x.getBoundingClientRect().width > 0).pop()?.click(); });
    await S(3500);
    await p.evaluate(() => { [...document.querySelectorAll('button,[role=option]')].find((x) => /deploy a free cluster/.test(x.innerText))?.click(); });
    await S(15000);
    const box = () => p.evaluate(() => { const r = document.querySelector('[data-lgid="lg-modal"]').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, radius: getComputedStyle(document.querySelector('[data-lgid="lg-modal"]')).borderRadius }; });
    await p.evaluate(() => { for (const e of document.querySelectorAll('[data-lgid="lg-modal"] *')) if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 0; document.activeElement?.blur(); });
    await S(1200);
    const { radius, ...clip } = await box(); console.log(n, JSON.stringify(clip), radius, await p.evaluate(() => getComputedStyle(document.querySelector('[data-lgid="lg-modal"] p')).fontSize));
    await p.screenshot({ path: `out/shots/${n}.png`, clip });
  } catch (e) { console.log('ERR', n, e.message); }
  await b.close().catch(() => {});
};
const table = async () => {
  const b = await open();
  await Promise.all([1240, 1280, 1330].map(async (w) => {
    const p = await b.newPage();
    try {
      await p.setViewport({ width: w, height: 1100, deviceScaleFactor: 3 });
      await p.goto('https://www.mongodb.design/component/table/live-example', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(8000);
      await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /Expand row/.test(e.ariaLabel || ''))?.click()); await S(1500);
      await p.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); }); await p.mouse.move(5, 5); await S(400);
      const t = await p.evaluate(() => { const t = document.querySelector('table'), r = (e) => { const x = e.getBoundingClientRect(); return [x.x, x.y, x.width, x.height].map((n) => Math.round(n * 10) / 10); }; return { t: r(t), th: [...t.querySelectorAll('th')].map(r), rows: [...t.querySelectorAll('tr')].map((e) => r(e)[1]), fs: getComputedStyle(t.querySelector('td')).fontSize }; });
      console.log('table', w, JSON.stringify(t));
      const enc = t.th[3]; // up to the end of the Encryptor column
      await p.screenshot({ path: `out/shots/table-${w}.png`, clip: { x: t.t[0] - 20, y: t.t[1] - 14, width: enc[0] + enc[2] - t.t[0] + 20, height: t.rows[11] - t.t[1] + 14 } });
    } catch (e) { console.log('ERR table', w, e.message); }
  }));
  await b.close();
};
await Promise.all([chat(480, 640), chat(480, 740), table()]);
