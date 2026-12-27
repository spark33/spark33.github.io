import { B, EN, ok, mk } from '../helpers.mjs';

// An English reader gets Baze in English (2026-12-26): baze.co opens in Korean, so English pages link to baze.co/en/, Korean ones to
// baze.co, and the same for mindlogic.ai; and the phone cut of the case study's picker is the same pixels as the whole capture
export default async () => {
  const p = await mk({ w: 1440, h: 900 });
  for (const path of [...EN, ...EN.map((x) => '/ko' + x), '/lab/hero/', '/ko/lab/hero/']) { const r = await p.goto(B + path, { waitUntil: 'load' }); if (r.status() === 404) continue;
    const a = await p.evaluate(() => [...document.querySelectorAll('a[href*="//baze.co"], a[href*="//mindlogic.ai"]')].map((x) => x.href)), need = /^(\/ko)?\/($|work\/baze|writing\/(palette|the-sheet))/.test(path);
    if (need || a.length) ok(`english ${path}: baze.co and mindlogic.ai in the page's own language`, (!need || a.some((x) => /baze/.test(x))) && a.every((x) => (path.startsWith('/ko') ? ['https://baze.co/', 'https://mindlogic.ai/'] : ['https://baze.co/en/', 'https://mindlogic.ai/en']).includes(x)), a.join()); }
  await p.goto(B + '/work/baze/', { waitUntil: 'load' });
  const m = await p.evaluate(async () => { const s = document.querySelector('.case .screen a.zoom source'), all = new Image(), cut = new Image(); all.src = s.closest('a').href; cut.src = s.srcset; await Promise.all([all.decode(), cut.decode()]);
    const [x, y, w, h] = s.dataset.crop.split(' ').map(Number), c = cut.naturalWidth, d = cut.naturalHeight, px = (im, ...f) => { const v = document.createElement('canvas'); v.width = c >> 1; v.height = d >> 1; const g = v.getContext('2d'); g.drawImage(im, ...f, 0, 0, v.width, v.height); return g.getImageData(0, 0, v.width, v.height).data; };
    const P = px(cut, 0, 0, c, d), Q = px(all, x * all.naturalWidth, y * all.naturalHeight, c, d); let diff = 0; for (let k = 0; k < P.length; k++) diff += Math.abs(P[k] - Q[k]);
    return { full: [all.naturalWidth, all.naturalHeight], attr: [+s.nextElementSibling.getAttribute('width'), +s.nextElementSibling.getAttribute('height')], cut: [c, d], dw: Math.abs(w * all.naturalWidth - c), dh: Math.abs(h * all.naturalHeight - d), diff: +(diff / P.length).toFixed(2) }; });
  ok('english: the model picker has the size the page says, and its phone cut is a part of it, pixel for pixel', m.full.join() === m.attr.join() && m.dw < .1 && m.dh < .1 && m.diff < 3, JSON.stringify(m));
  await p.close();
};
