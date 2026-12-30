import { B, sleep, ok, mk } from '../helpers.mjs';

// Soft navigation: no reloads, state carried, scripts re-init, back/forward
export default async () => {
  const p = await mk(); let loads = 0; p.on('load', () => loads++);
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(500); loads = 0;
  await p.evaluate(() => (window.__m = 1));
  const alive = async () => (await p.evaluate(() => window.__m)) === 1;
  await p.evaluate(() => document.querySelector('.under-strip a[href="/work/baze/"]').click()); await sleep(900);
  ok('nav home→case', p.url().endsWith('/work/baze/') && await alive());
  ok('case: the nav marks Work', await p.$eval('.snav [aria-current="page"]', (a) => a.getAttribute('href')) === '/work/');
  await p.goBack(); await sleep(900);
  ok('browser Back → home, content matches', new URL(p.url()).pathname === '/' && !!(await p.$('.strip img')) && await alive());
  await p.goForward(); await sleep(900);
  ok('browser Forward → case, content matches', !!(await p.$('.case h1')) && await alive());
  ok('case: other pieces are linked after the result, not under the bet', await p.evaluate(() => { const a = [...document.querySelectorAll('main a[href^="/work/"]:not([role=button], .zoom, .vplay)')], end = document.querySelector('#result'); return a.length >= 2 && a.every((x) => end.compareDocumentPosition(x) === Node.DOCUMENT_POSITION_FOLLOWING); }));
  await p.evaluate(() => document.querySelector('.keep .rows a').click()); await sleep(900);
  ok('case → linked piece', /\/work\/(?!baze)./.test(p.url()));
  // post → next post (Keep reading) → the nav's Work → the list
  const piece = p.url(); await p.evaluate(() => document.querySelector('.keep .rows li[data-s] a').click()); await sleep(900);
  ok('piece → the next piece', /\/work\/(?!baze)./.test(p.url()) && p.url() !== piece, `${piece} → ${p.url()}`);
  const before = p.url();
  await p.evaluate(() => document.querySelector('.snav a[href="/work/"]').click()); await sleep(900);
  ok('the nav\'s Work goes to /work/, which lists the case study and every piece', new URL(p.url()).pathname === '/work/' && (await p.$$eval('.rows > li', (l) => l.length)) === 6, `${before} → ${p.url()}`);
  // home → post → browser Back restores scroll
  await p.evaluate(() => document.querySelector('.snav .name').click()); await sleep(900);
  await p.evaluate(() => document.querySelector('#writing').scrollIntoView({ behavior: 'instant' })); await sleep(400);
  const y0 = await p.evaluate(() => scrollY);
  await p.evaluate(() => document.querySelector('#writing .story .links a').click()); await sleep(900);
  await p.goBack(); await sleep(1200);
  const y1 = await p.evaluate(() => scrollY);
  ok('home → piece → Back restores scroll', new URL(p.url()).pathname === '/' && Math.abs(y1 - y0) < 60, `y0=${y0} y1=${y1}`);
  // a link to a section lands its heading near the top
  await p.evaluate(() => document.querySelector('#writing a[href="/work/the-sheet/"]').click()); await sleep(900);
  const id = await p.evaluate(() => document.querySelectorAll('.prose h2[id]')[1].id);
  await p.evaluate((id) => { const a = document.createElement('a'); a.href = '#' + id; document.querySelector('.post .prose').append(a); a.click(); }, id); await sleep(1200);
  const top = await p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
  ok('a #section link scrolls to its heading', top >= 0 && top < 140, 'top=' + top);
  ok('no full reloads during all of the above', loads === 0, 'loads=' + loads);
  await p.close();
};
