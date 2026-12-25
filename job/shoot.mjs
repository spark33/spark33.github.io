import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const ids = () => [...new Set([...document.querySelectorAll('[data-lgid]')].map((e) => e.dataset.lgid))].slice(0, 60);
const docs = async () => {
  const p = await b.newPage();
  try {
    await p.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
    await p.goto('https://www.mongodb.com/docs/', { waitUntil: 'domcontentloaded', timeout: 40000 }); await S(8000);
    console.log('btn', await p.evaluate(() => {
      const e = [...document.querySelectorAll('button')].filter((x) => /MongoDB Assistant/.test(x.innerText || x.ariaLabel) && x.getBoundingClientRect().width > 0).pop();
      e?.click(); return e?.outerHTML.slice(0, 200);
    }));
    await S(5000);
    await p.screenshot({ path: 'out/shots/open.jpg', type: 'jpeg', quality: 85 });
    console.log('lgid', JSON.stringify(await p.evaluate(ids)));
    let t; for (const x of await p.$$('textarea')) if (await x.boundingBox()) t = x;
    if (t) {
      await t.click(); await t.type('How do you deploy a free cluster in Atlas?', { delay: 15 }); await p.keyboard.press('Enter');
      await S(3000); await p.screenshot({ path: 'out/shots/asking.jpg', type: 'jpeg', quality: 85 });
      await S(20000); await p.screenshot({ path: 'out/shots/answer.png' });
      console.log('lgid2', JSON.stringify(await p.evaluate(ids)));
      console.log('boxes', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[data-lgid*=chat],[data-lgid*=message]')].slice(0, 30).map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.lgid, r.x | 0, r.y | 0, r.width | 0, r.height | 0]; }))));
    } else console.log('no textarea');
  } catch (e) { console.log('ERR docs', e.message); }
};
const table = async () => {
  const p = await b.newPage();
  try {
    await p.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 2 });
    await p.goto('https://www.mongodb.design/component/table/live-example', { waitUntil: 'domcontentloaded', timeout: 40000 }); await S(9000);
    console.log('table', JSON.stringify(await p.evaluate(() => ({ t: [...document.querySelectorAll('table')].map((e) => { const r = e.getBoundingClientRect(); return [r.x | 0, r.y | 0, r.width | 0, r.height | 0]; }), txt: document.body.innerText.slice(-900) }))));
    await p.screenshot({ path: 'out/shots/table.png' });
    await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /Expand row/.test(e.ariaLabel || ''))?.click()); await S(1500);
    await p.screenshot({ path: 'out/shots/table-open.png' });
  } catch (e) { console.log('ERR table', e.message); }
};
await Promise.all([docs(), table()]);
await b.close();
