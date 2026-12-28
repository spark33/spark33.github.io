import { B, sleep, browser, ok } from '../helpers.mjs';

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
  await p.close();
};
