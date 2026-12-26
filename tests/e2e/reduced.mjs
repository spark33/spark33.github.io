import { B, sleep, ok, mk } from '../helpers.mjs';

// Reduced motion: every mark and sequence shows its end state; things still work
export default async () => {
  const p = await mk({ reduced: true, intro: true });
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const sh = await p.evaluate(() => { const ms = [...document.querySelectorAll('.mk[data-mark]')], as = [...document.querySelectorAll('[data-arrow-to]')]; return { marks: ms.length, drawn: ms.filter((m) => m.querySelector(':scope > svg.mark:not(.pending) path')?.getAttribute('d')).length, notes: as.length, arrows: document.querySelectorAll('svg.arrows > svg.mark:not(.pending)').length }; });
  ok('reduced motion: a piece shows all its marks and arrows drawn', sh.marks === 3 && sh.drawn === 3 && sh.notes === 2 && sh.arrows === 2, JSON.stringify(sh));
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const r = await p.evaluate(() => ({ still: document.documentElement.classList.contains('still'), pending: document.querySelectorAll('svg.mark.pending, .mark.pending').length, marks: document.querySelectorAll('.mk > svg.mark').length, arrows: document.querySelectorAll('svg.arrows > svg.mark').length, armed: !!document.querySelector('.wb.armed'), asks: [...document.querySelectorAll('.wb .ask')].map((a) => getComputedStyle(a).opacity) }));
  ok('reduced motion: the marks show drawn, the whiteboard shows its end state', r.still && r.pending === 0 && r.marks === 1 && r.arrows === 4 && !r.armed && r.asks.every((o) => o === '1'), JSON.stringify(r));
  await p.evaluate(() => document.querySelector('#work a[href="/work/baze/"]').click()); await sleep(600);
  ok('reduced motion: navigation works', p.url().endsWith('/work/baze/'));
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(800);
  ok('reduced motion: Baze mock jumps to the end state', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze');
  await p.close();
};
