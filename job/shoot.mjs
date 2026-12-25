import puppeteer from 'puppeteer-core';
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const open = () => puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const chat = async (n, q, h) => {
  const b = await open(), p = await b.newPage();
  try {
    await p.setViewport({ width: 480, height: h, deviceScaleFactor: 3 });
    await p.goto('https://www.mongodb.com/docs/', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(6000);
    await p.evaluate(() => { [...document.querySelectorAll('button')].filter((x) => /MongoDB Assistant/.test(x.innerText || x.ariaLabel) && x.getBoundingClientRect().width > 0).pop()?.click(); });
    await S(3500);
    await p.focus('[data-lgid="lg-modal"] textarea'); await p.keyboard.type(q, { delay: 10 }); await p.keyboard.press('Enter');
    await S(14000);
    const r = await p.evaluate(() => { document.activeElement?.blur(); const m = document.querySelector('[data-lgid="lg-modal"]'), b = m.getBoundingClientRect(), f = [...m.querySelectorAll('*')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.tagName !== 'TEXTAREA').map((e) => [e.scrollHeight, e.clientHeight, Math.round(e.scrollTop)]); return { clip: { x: b.x, y: b.y, width: b.width, height: b.height }, f, said: m.innerText.slice(0, 900) }; });
    console.log(n, JSON.stringify(r)); await S(500);
    await p.screenshot({ path: `out/shots/${n}.png`, clip: r.clip });
  } catch (e) { console.log('ERR', n, e.message); }
  await b.close().catch(() => {});
};
const table = async () => {
  const b = await open();
  await Promise.all([[1280, [0, 1]], [1330, [0, 1]], [1330, [0, 2]]].map(async ([w, open]) => {
    const p = await b.newPage();
    try {
      await p.setViewport({ width: w, height: 1100, deviceScaleFactor: 3 });
      await p.goto('https://www.mongodb.design/component/table/live-example', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(8000);
      for (const k of [...open].reverse()) { await p.evaluate((k) => [...document.querySelectorAll('table button')].filter((e) => /Expand row/.test(e.ariaLabel || ''))[k]?.click(), k); await S(1200); }
      await p.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); }); await p.mouse.move(5, 5); await S(400);
      const t = await p.evaluate(() => { const t = document.querySelector('table'), r = (e) => { const x = e.getBoundingClientRect(); return [x.x, x.y, x.width, x.height].map((n) => Math.round(n * 10) / 10); }; return { t: r(t), th: [...t.querySelectorAll('th')].map(r), rows: [...t.querySelectorAll('tr')].map((e) => r(e)[1]), say: [...t.querySelectorAll('tr')].slice(0, 13).map((e) => e.innerText.replace(/\s+/g, ' ')), fs: getComputedStyle(t.querySelector('td')).fontSize }; });
      console.log('table', w, JSON.stringify(t));
      const enc = t.th[3]; // up to the end of the Encryptor column
      await p.screenshot({ path: `out/shots/table-${w}-${open.join('')}.png`, clip: { x: t.t[0] - 20, y: t.t[1] - 14, width: enc[0] + enc[2] - t.t[0] + 20, height: t.rows[11] - t.t[1] + 14 } });
    } catch (e) { console.log('ERR table', w, e.message); }
  }));
  await b.close();
};
await Promise.all([chat('port', 'What port does MongoDB use by default?', 740), chat('size', 'What is the maximum size of a document?', 740), chat('id', 'What is an ObjectId made of?', 740), table()]);
