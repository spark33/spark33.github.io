import { B, sleep, browser, ok, mk } from '../helpers.mjs';

// Copy button, no hover cards, keyboard
export default async () => {
  const p = await mk();
  const ctx = browser.defaultBrowserContext(); await ctx.setPermission(B, ...['clipboard-read', 'clipboard-write'].map((name) => ({ permission: { name }, state: 'granted' })));
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const btn = '[data-copylink]';
  await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), btn); await sleep(200);
  const label = await p.$eval(btn, (e) => e.textContent);
  await p.click(btn); await sleep(200); await p.click(btn); await sleep(1800);
  ok('copy: label comes back after a double click', (await p.$eval(btn, (e) => e.textContent)) === label, await p.$eval(btn, (e) => e.textContent));
  // v2 has no hover cards: pointing at a link or the Email button shows nothing extra and moves nothing
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  for (const sel of ['.snav .action', '.snav .links a', '#work a.link', '.site-foot .mail']) {
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(150);
    const r0 = await p.$eval(sel, (e) => JSON.stringify(e.getBoundingClientRect()));
    await p.hover(sel); await sleep(500);
    const c = await p.evaluate((s) => ({ card: !!document.querySelector('#card.on, .card.on'), same: JSON.stringify(document.querySelector(s).getBoundingClientRect()) }), sel);
    ok(`hover ${sel}: no card, nothing moves`, !c.card && c.same === r0, JSON.stringify({ card: c.card }));
  }
  await p.mouse.move(2, 2);
  // keyboard: the skip link first, then every stop shows a focus ring
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const seen = [];
  for (let i = 0; i < 16; i++) {
    await p.keyboard.press('Tab'); await sleep(120);
    seen.push(await p.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${a.tagName}${a.id ? '#' + a.id : ''}${a.className ? '.' + String(a.className).split(' ')[0] : ''}:${(a.textContent || '').trim().slice(0, 14)}:${(cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' ? 'ring' : 'NORING'}`; }));
  }
  ok('keyboard: the skip link comes first', /^A\.skip/.test(seen[0]), seen[0]);
  ok('keyboard: every stop shows a focus ring', seen.every((s) => s.endsWith('ring') && !s.endsWith('NORING')), seen.join(' > '));
  ok('keyboard: the picture that opens at full size is a stop', seen.some((s) => s.startsWith('A.zoom')), seen.join(' > '));
  // Enter on a writing row opens the piece
  await p.evaluate(() => document.querySelector('#writing .rows a').focus()); await sleep(200);
  await p.keyboard.press('Enter'); await sleep(1000);
  ok('keyboard: Enter on a row opens the piece', /\/writing\/[a-z-]+\/$/.test(p.url()), p.url());
  await p.close();
};
