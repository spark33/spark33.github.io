import { B, sleep, ok, mk } from '../helpers.mjs';

// Content widths on phones (grids that keep their desktop columns squeeze text), and the nav on a phone
export default async () => {
  const p = await mk({ w: 390, h: 844, mobile: true });
  for (const [path, sel] of [['/writing/attention/', '.post .dek'], ['/writing/attention/', '.post h1'], ['/work/baze/', '.case .col-body p.measure'], ['/writing/attention/', '.keep .rows'], ['/', '.site-foot h2'], ['/', '.site-foot .foot'], ['/work/baze/', '.case .glance'], ['/writing/', '.rows'], ['/about/', '.cv']]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const wd = await p.$eval(sel, (e) => Math.round(e.getBoundingClientRect().width));
    ok(`phone ${path} ${sel} uses the width`, wd >= 300, `width=${wd}`);
  }
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  const nav = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const m = r('.snav .action'), o = r('.snav .langto'), l = [...document.querySelectorAll('.snav .links a')].map((a) => a.getBoundingClientRect());
    return { mail: [Math.round(m.top), Math.round(m.right), Math.round(m.height)], other: [Math.round(o.right), Math.round(o.height)], links: l.map((x) => [Math.round(x.top), Math.round(x.height)]) }; });
  ok('phone: the nav fits: Email and the other language in the first row, the three links under it, 44px targets', nav.mail[0] < 80 && nav.mail[1] <= 390 && nav.mail[2] >= 44 && nav.other[0] <= 390 && nav.other[1] >= 44 && nav.links.every(([t, hh]) => t < 160 && hh >= 44), JSON.stringify(nav));
  await p.evaluate(() => document.querySelector('#writing').scrollIntoView({ behavior: 'instant' })); await sleep(300);
  const hy = await p.evaluate(() => Math.round(document.querySelector('#writing').getBoundingClientRect().top));
  ok('phone: #writing lands at the top of the screen', hy >= -2 && hy < 120, `top=${hy}`);
  await p.close();
};
