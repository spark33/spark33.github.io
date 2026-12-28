import { B, sleep, ok, mk } from '../helpers.mjs';

// Content widths on phones (grids that keep their desktop columns squeeze text), and the nav on a phone
export default async () => {
  const p = await mk({ w: 390, h: 844, mobile: true });
  for (const [path, sel] of [['/work/attention/', '.post .dek'], ['/work/attention/', '.post h1'], ['/work/baze/', '.case .col-body p.measure'], ['/work/attention/', '.keep .rows'], ['/', '.site-foot h2'], ['/', '.site-foot .foot'], ['/work/baze/', '.case .glance'], ['/work/', '.rows'], ['/about/', '.cv']]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const wd = await p.$eval(sel, (e) => Math.round(e.getBoundingClientRect().width));
    ok(`phone ${path} ${sel} uses the width`, wd >= 300, `width=${wd}`);
  }
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  const nav = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const m = r('.snav .name'), o = r('.snav .langto'), l = [...document.querySelectorAll('.snav .links a')].map((a) => a.getBoundingClientRect());
    return { name: [Math.round(m.top), Math.round(m.right)], other: [Math.round(o.right), Math.round(o.height), Math.round(o.top)], links: l.map((x) => [Math.round(x.top), Math.round(x.height)]) }; });
  ok('phone: the nav is one row: the name, Work, About and the other language, 44px targets', nav.name[0] < 80 && nav.other[0] <= 390 && nav.other[1] >= 44 && nav.links.length === 2 && nav.links.every(([t, hh]) => t === nav.name[0] && hh >= 44) && nav.other[2] === nav.name[0], JSON.stringify(nav));
  await p.evaluate(() => document.querySelector('#writing').scrollIntoView({ behavior: 'instant' })); await sleep(300);
  const hy = await p.evaluate(() => Math.round(document.querySelector('#writing').getBoundingClientRect().top));
  ok('phone: #writing lands at the top of the screen', hy >= -2 && hy < 120, `top=${hy}`);
  await p.close();
};
