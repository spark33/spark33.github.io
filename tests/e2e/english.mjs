import { B, EN, ok, mk } from '../helpers.mjs';

// An English reader gets Baze in English (2026-12-26): baze.co opens in Korean, so English pages link to baze.co/en/, Korean ones to
// baze.co, and the same for mindlogic.ai; and the case study's translated picker is the size its page says
export default async () => {
  const p = await mk({ w: 1440, h: 900 });
  for (const path of [...EN, ...EN.map((x) => '/ko' + x), '/lab/hero/', '/ko/lab/hero/']) { const r = await p.goto(B + path, { waitUntil: 'load' }); if (r.status() === 404) continue;
    const a = await p.evaluate(() => [...document.querySelectorAll('a[href*="//baze.co"], a[href*="//mindlogic.ai"]')].map((x) => x.href)), need = /^(\/ko)?\/($|work\/(baze|palette|the-sheet))/.test(path);
    if (need || a.length) ok(`english ${path}: baze.co and mindlogic.ai in the page's own language`, (!need || a.some((x) => /baze/.test(x))) && a.every((x) => (path.startsWith('/ko') ? ['https://baze.co/', 'https://mindlogic.ai/'] : ['https://baze.co/en/', 'https://mindlogic.ai/en']).includes(x)), a.join()); }
  await p.goto(B + '/work/baze/', { waitUntil: 'load' });
  const m = await p.evaluate(async () => { const a = document.querySelector('.case .screen a.zoom'), i = a.querySelector('img'), all = new Image(); all.src = a.href; await all.decode(); return { full: [all.naturalWidth, all.naturalHeight], attr: ['width', 'height'].map((k) => +i.getAttribute(k)) }; });
  ok('english: the model picker has the size the page says', m.full.join() === m.attr.join(), JSON.stringify(m));
  await p.close();
};
