import { B, sleep, ok, mk } from '../helpers.mjs';

// Touch: one tap opens the piece; no hover card on touch
export default async () => {
  const p = await mk({ w: 390, h: 844, mobile: true });
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  // the strip: it slides under a finger, the page doesn't, and a tap goes to that piece's story
  const slid = await p.evaluate(() => { const u = document.querySelector('.strip ul'); u.scrollTo({ left: 300, behavior: 'instant' }); return { left: u.scrollLeft, more: u.scrollWidth > u.clientWidth, page: document.documentElement.scrollWidth <= innerWidth }; });
  ok('touch: the strip slides sideways and the page stays put', slid.left > 200 && slid.more && slid.page, JSON.stringify(slid));
  await p.goto(B + '/writing/', { waitUntil: 'networkidle0' });
  ok('touch: every row shows its dek', await p.evaluate(() => [...document.querySelectorAll('.rows .de')].every((d) => d.getBoundingClientRect().height > 20)));
  await p.evaluate(() => document.querySelector('.rows li:nth-child(2)').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
  const box = await (await p.$('.rows li:nth-child(2) a')).boundingBox();
  await p.touchscreen.tap(box.x + 30, box.y + 20); await sleep(1000);
  ok('touch: one tap opens the piece', /\/writing\/[a-z-]+\/$/.test(p.url()), p.url());
  ok('touch: no hover card', !(await p.evaluate(() => document.querySelector('#card')?.classList.contains('on'))));
  // the sparkle specimen on a phone
  await p.goto(B + '/writing/sparkle/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.doors').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
  const sb = await (await p.$('.doors .spk')).boundingBox(); await p.touchscreen.tap(sb.x + 10, sb.y + 10); await sleep(1700);
  ok('touch: sparkle opens its popover + hint', await p.evaluate(() => !document.querySelector('.doors .pop').hidden && !!document.querySelector('.doors .hint')));
  // a tap opens the picture at full size: twice as wide as the screen, starting at its left edge, and it pans; Close is a 44px target
  for (const path of ['/', '/ko/', '/work/baze/', '/writing/the-sheet/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.querySelector('main a.zoom').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
    const zb = await (await p.$('main a.zoom')).boundingBox(); await p.touchscreen.tap(zb.x + zb.width / 2, zb.y + zb.height / 2); await sleep(500);
    const v = await p.evaluate(() => { const d = document.querySelector('dialog.viewer'); if (!d?.open) return null; const sc = d.querySelector('.vscroll'), im = d.querySelector('img').getBoundingClientRect(), c = d.querySelector('.vclose').getBoundingClientRect(), l0 = Math.round(sc.scrollLeft), fig = document.querySelector('main a.zoom'), cut = fig.querySelector('source[data-crop]'), crop = cut && matchMedia(cut.media).matches ? cut.dataset.crop.split(' ').map(Number) : null, want = crop ? Math.round(crop[0] * im.width) : 0, least = crop ? fig.querySelector('img').getBoundingClientRect().width / crop[2] : 0; sc.scrollLeft = 200;
      return { w: Math.round(im.width), left: Math.round(im.left + sc.scrollLeft - 200 + l0), l0, want, least: Math.round(least), panned: sc.scrollLeft, side: d.scrollWidth <= innerWidth + 1, hint: (() => { const q = d.querySelector('.vhint').getBoundingClientRect(); return q.width > 0 && q.left >= 0 && q.right < c.left && q.bottom <= im.top + 1; })(), close: [Math.round(c.width), Math.round(c.height)], on: c.right <= innerWidth && c.top >= 0 }; });
    ok(`touch ${path}: a tap opens the picture at twice the screen's width from its left edge, or no smaller than its phone cut and on the same spot, it pans, and a line says so`, !!v && v.w > 390 && v.w <= Math.max(780, v.least) + 1 && v.w >= v.least - 1 && v.left >= 0 && Math.abs(v.l0 - v.want) <= 1 && v.panned === 200 && v.side && v.hint && v.close.every((x) => x >= 44) && v.on, JSON.stringify(v));
    const cb = await (await p.$('.viewer .vclose')).boundingBox(); await p.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2); await sleep(300);
    ok(`touch ${path}: Close closes it`, await p.evaluate(() => !document.querySelector('dialog.viewer').open && !document.documentElement.classList.contains('viewing')));
  }
  await p.close();
};
