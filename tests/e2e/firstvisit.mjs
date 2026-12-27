import { B, sleep, ok, mk } from '../helpers.mjs';

// A first visit: the page shows at once (the moonrise is gone), and the hand draws once
export default async () => {
  const p = await mk({ intro: true });
  await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await sleep(300);
  const st = await p.evaluate(() => ({ cls: document.documentElement.className, loader: !!document.querySelector('.loader'), vis: getComputedStyle(document.querySelector('h1')).opacity }));
  ok('first visit: no moonrise, the claim is there at once', !/intro/.test(st.cls) && !st.loader && st.vis === '1', JSON.stringify(st));
  await sleep(1500);
  ok('first visit: the first screen has no hand marks (the hello is words only)', await p.evaluate(() => !document.querySelector('.page-head .mk, .page-head [data-arrow-to]')));
  // marks and arrows wait until they're on screen, then draw once (the old name on Baze is in the first screen; the-sheet's come on the way down)
  { const s = await mk({ intro: true });
    for (const path of ['/work/baze/', '/writing/the-sheet/']) {
      await s.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(900);
      const sel = '.mk[data-mark]:not([data-seq]), [data-arrow-to]:not([data-seq]), [data-pen]';
      const state = () => s.evaluate((q) => { return [...document.querySelectorAll(q)].map((h) => { const b = h.getBoundingClientRect(); if (h.dataset.pen) return { on: b.top >= 0 && b.bottom <= innerHeight * .9, below: b.top > innerHeight, cls: [...h.querySelectorAll('svg.pen path')].some((x) => x.getAttribute('d')?.length > 20) ? 'draw' : 'pending' }; const m = h.matches('[data-arrow-to]') ? h.closest('.mk-layer').querySelector('svg.arrows > svg') : h.querySelector(':scope > svg.mark'); return { on: b.top >= 0 && b.bottom <= innerHeight * .9, below: b.top > innerHeight, cls: m?.getAttribute('class') || '' }; }); }, sel);
      const a = await state();
      await s.evaluate(async (q) => { for (const h of document.querySelectorAll(q)) { h.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 900)); } }, sel);
      const z = await state();
      ok(`first visit ${path}: marks below the fold wait, and each draws once it is on screen`, a.length === (path === '/work/baze/' ? 2 : 5) && a.some((x) => x.below) && a.filter((x) => x.below).every((x) => /pending/.test(x.cls)) && a.filter((x) => x.on).every((x) => /draw/.test(x.cls)) && z.every((x) => /\bdraw\b/.test(x.cls) && !/pending/.test(x.cls)), JSON.stringify({ a, z }));
    }
    await s.close(); }
  // the whiteboard plays when it comes into view, finished by ~1.2s
  await p.evaluate(() => document.querySelector('.wb').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(1700);
  const wb = await p.evaluate(() => ({ asks: [...document.querySelectorAll('.wb .ask')].map((a) => getComputedStyle(a).opacity), circle: document.querySelector('.wb .answer .mk > svg.mark')?.getAttribute('class'), arrows: document.querySelectorAll('.wb svg.arrows path').length }));
  ok('first visit: the whiteboard\'s asks arrive and the answer gets its one marker circle', wb.asks.every((o) => o === '1') && /mark--circle/.test(wb.circle || '') && /draw/.test(wb.circle || '') && wb.arrows === 3, JSON.stringify(wb));
  await p.close();
};
