import { B, sleep, ok, mk } from '../helpers.mjs';

// Styles that must apply; the fonts are v2's and served from the site
export default async () => {
  const p = await mk(); const reqs = []; p.on('request', (r) => reqs.push(r.url()));
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(400);
  ok('home: no hand on it, so its font isn’t loaded', !(await p.$('.t-pen')) && !reqs.some((u) => /shantell/.test(u)));
  await p.goto(B + '/work/baze/', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(400);
  const f = await p.evaluate(() => ({ body: getComputedStyle(document.body).fontFamily, h1: getComputedStyle(document.querySelector('h1')).fontWeight, pen: getComputedStyle(document.querySelector('.t-pen')).fontFamily,
    loaded: [...document.fonts].filter((x) => x.status === 'loaded').map((x) => x.family.replace(/"/g, '') + ' ' + x.weight), bg: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.body).color }));
  ok('case study: Host Grotesk for reading, Shantell Sans for the hand, both loaded', /^"?Host Grotesk/.test(f.body) && /Shantell Sans/.test(f.pen) && f.loaded.some((x) => /^Host Grotesk/.test(x)) && f.loaded.some((x) => /^Shantell Sans/.test(x)) && f.h1 === '600', JSON.stringify(f));
  ok('case study: white paper, ink type', f.bg === 'rgb(255, 255, 255)' && f.ink === 'rgb(17, 17, 17)', JSON.stringify(f));
  const ext = reqs.filter((u) => /fonts\.googleapis|fonts\.gstatic/.test(u));
  ok('fonts are served from the site (no Google Fonts requests)', ext.length === 0, ext.slice(0, 3).join(' '));
  // the first design's styles and card data belong to /lab/ (src/styles/lab.css, src/scripts/cards.ts); no page of the site loads them
  for (const path of ['/', '/writing/sola/', '/work/baze/']) {
    const h = await (await fetch(B + path)).text(), css = (await Promise.all([...h.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(async (x) => (await fetch(B + x[1])).text()))).join('');
    ok(`${path}: nothing of the first design is loaded: no old styles, no hover-card data`, css.length > 5e4 && !/\.lede|\.rwall|\.rail[ .{]/.test(css) && !h.includes('id="site-data"'), `css=${css.length}`);
  }
  await p.close();
};
