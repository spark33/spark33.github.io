import puppeteer from 'puppeteer-core';
const S = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const read = (p) => p.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((e) => [...e.querySelectorAll('td')].slice(0, 4).map((d) => d.innerText.trim())));
const press = (p, re, k) => p.evaluate((re, k) => { const x = [...document.querySelectorAll('table button')].filter((e) => new RegExp(re).test(e.ariaLabel || ''))[k]; x?.click(); return !!x; }, re, k);
const ok = (r) => /^(Replica set|Sharded cluster)$/.test(r[2]);
// one page per sort: [which sort button, how many presses]
await Promise.all([[0, 0], [0, 1], [0, 2], [1, 1], [1, 2]].map(async ([col, n]) => {
  const p = await b.newPage(), tag = `${col}${n}`;
  try {
    await p.setViewport({ width: 1280, height: 1100, deviceScaleFactor: 3 });
    await p.goto('https://www.mongodb.design/component/table/live-example', { waitUntil: 'domcontentloaded', timeout: 30000 }); await S(8000);
    for (let i = 0; i < n; i++) { await press(p, '^Sort by|^Unsort|sort', col); await S(500); }
    for (let k = 0; k < 6; k++) {
      await press(p, 'Expand row', k); await S(700);
      const rows = await read(p), clean = rows.slice(0, 10).every(ok);
      console.log(tag, 'open', k, clean ? 'CLEAN' : '', JSON.stringify(rows.slice(0, 11).map((r) => r[0] + ' ' + r[2].slice(0, 9))));
      if (clean) {
        await p.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); }); await p.mouse.move(5, 5); await S(300);
        const t = await p.evaluate(() => { const t = document.querySelector('table'), r = (e) => { const x = e.getBoundingClientRect(); return [x.x, x.y, x.width]; }; return { t: r(t), enc: r(t.querySelectorAll('th')[3]), end: r(t.querySelectorAll('tr')[11])[1] }; });
        await p.screenshot({ path: `out/shots/clean-${tag}-${k}.png`, clip: { x: t.t[0] - 20, y: t.t[1] - 14, width: t.enc[0] + t.enc[2] - t.t[0] + 20, height: t.end - t.t[1] + 14 } });
      }
      await press(p, 'Collapse row', 0); await S(500);
    }
  } catch (e) { console.log('ERR', tag, e.message); }
}));
await b.close();
