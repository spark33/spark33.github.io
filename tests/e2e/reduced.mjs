import { B, LISTED, sleep, ok, mk } from '../helpers.mjs';

// Reduced motion: every mark and sequence shows its end state; things still work
export default async () => {
  const p = await mk({ reduced: true, intro: true });
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const sh = await p.evaluate(() => { const ms = [...document.querySelectorAll('[data-pen]')]; return { marks: ms.length, drawn: ms.filter((m) => m.querySelector(':scope > svg.pen path')?.getAttribute('d')?.length > 20).length }; });
  ok('reduced motion: a piece shows all its marks and arrows drawn', sh.marks === 5 && sh.drawn === 5, JSON.stringify(sh));
  // the highlighter's end runs a little past its last word: the full stop there still shows
  const stops = [];
  for (const l of ['', '/ko']) for (const e of LISTED) {
    await p.goto(`${B}${l}/writing/${e}/`, { waitUntil: 'networkidle0' });
    const n = await p.$$eval('.post [data-pen^=highlight]', (x) => x.length);
    for (let i = 0; i < n; i++) {
      const at = await p.evaluate((i) => { const h = document.querySelectorAll('.post [data-pen^=highlight]')[i], t = h.nextSibling; h.scrollIntoView({ block: 'center', behavior: 'instant' }); if (!/^[.,:]/.test(t?.data || '')) return null;
        const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 1); const b = r.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; }, i);
      if (!at) continue; await sleep(150);
      // how much ink is there, with the highlight and without it
      const ink = async () => { const shot = await p.screenshot({ clip: at, encoding: 'base64' });
        return p.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return [...x.getImageData(0, 0, c.width, c.height).data].filter((v, k) => k % 4 === 0 && v < 140).length; }, shot); };
      const on = await ink(); await p.addStyleTag({ content: '.pen-highlight{ visibility:hidden; }' }); const off = await ink(); await p.evaluate(() => document.head.lastElementChild.remove());
      stops.push([l + e, on, off]);
    }
  }
  ok('a highlight never covers the full stop after it', stops.length >= 6 && stops.every(([, on, off]) => off > 0 && on >= off * .8), JSON.stringify(stops));
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const r = await p.evaluate(() => ({ still: document.documentElement.classList.contains('still'), pending: document.querySelectorAll('svg.mark.pending, .mark.pending').length, marks: document.querySelectorAll('.mk > svg.mark').length, arrows: document.querySelectorAll('svg.arrows > svg.mark').length, armed: !!document.querySelector('.wb.armed'), asks: [...document.querySelectorAll('.wb .ask')].map((a) => getComputedStyle(a).opacity) }));
  ok('reduced motion: the marks show drawn, the whiteboard shows its end state', r.still && r.pending === 0 && r.marks === 1 && r.arrows === 4 && !r.armed && r.asks.every((o) => o === '1'), JSON.stringify(r));
  await p.evaluate(() => document.querySelector('#work a[href="/work/baze/"]').click()); await sleep(600);
  ok('reduced motion: navigation works', p.url().endsWith('/work/baze/'));
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(800);
  ok('reduced motion: Baze mock jumps to the end state', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze');
  await p.close();
};
