import { B, sleep, browser, ok } from '../helpers.mjs';
import { phaseAt, moonPath } from '../../src/lib/moon.ts';

// The gate
export default async () => {
  const ctx2 = await browser.createBrowserContext(); const p = await ctx2.newPage(); await p.setViewport({ width: 1440, height: 900 });
  await p.goto(B + '/').catch(() => {}); await sleep(1500);
  ok('gate: no key → under construction', (await p.evaluate(() => location.href)).endsWith('/under-construction/'), p.url());
  await p.goto(B + '/work/baze/?preview=wrong', { waitUntil: 'networkidle0' }); await sleep(500);
  ok('gate: wrong key → under construction', p.url().endsWith('/under-construction/'), p.url());
  await p.goto(B + '/work/baze/?preview=testkey#result', { waitUntil: 'networkidle0' }); await sleep(600);
  ok('gate: right key opens the page and cleans the URL', p.url().endsWith('/work/baze/#result') && (await p.evaluate(() => getComputedStyle(document.body).visibility)) === 'visible', p.url());
  await p.evaluate(() => document.querySelector('.snav .name').click()); await sleep(900);
  await p.goBack(); await sleep(1000);
  ok('gate: Back to the first page (after the key) still swaps the content', !!(await p.$('.case h1')) && p.url().includes('/work/baze/'), p.url());
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('gate: key remembered', new URL(p.url()).pathname === '/');
  await p.goto(B + '/?preview=off', { waitUntil: 'networkidle0' }); await sleep(300);
  ok('gate: ?preview=off forgets', p.url().endsWith('/under-construction/'));
  for (const path of ['/work/', '/about/', '/ko/about/', '/writing/', '/ko/writing/sola/']) { await p.goto(B + path).catch(() => {}); await sleep(1200); ok(`gate: ${path} is gated too`, p.url().endsWith('/under-construction/'), p.url()); }
  // the page is built at the last deploy, but its year and moon are the visitor's now, in Seoul (2027-01-01: it said 2026 on New Year's Day)
  const then = Date.UTC(2030, 11, 31, 15, 30), q = await ctx2.newPage(); await q.evaluateOnNewDocument((t) => { const D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }; }, then);
  const at = () => q.evaluate(() => [document.querySelector('footer').textContent.trim(), document.querySelector('.moon path').getAttribute('d')]);
  await q.goto(B + '/under-construction/', { waitUntil: 'networkidle0' }); const now = await at(); await q.setJavaScriptEnabled(false); await q.reload({ waitUntil: 'load' }); const built = await at();
  ok('gate: the year on the holding page is the one it is in Seoul, and the moon tonight’s', now[0] === 'Seoul, 2031' && now[1] === moonPath(phaseAt(then), 7.25, 9) && now[1] !== built[1] && /^Seoul, 20\d\d$/.test(built[0]), JSON.stringify([now, built]));
  await q.close(); await p.close();
};
