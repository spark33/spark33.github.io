import { B, LISTED, ok, mk, colLeft } from '../helpers.mjs';

// Tablets and small laptops: the lead uses the width it has, a piece's headings go above their text instead of
// breaking up beside it (Keep reading too), and every section starts a block gap under what's above it. The text is on
// column 4 under 1200 and on column 3 from there; from 1344 a heading fits beside it, in three lines at most (2026-12-29)
export default async () => {
  for (const w of [768, 834, 1023, 1024, 1199, 1200, 1280, 1343]) {
    const p = await mk({ w, h: 1024 });
    for (const L of ['', '/ko']) for (const path of ['/work/baze/', '/work/', '/about/', '/work/attention/', ...LISTED.map((x) => `/work/${x}/`)]) {
      await p.goto(B + L + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate((colLeft) => { const cl = eval(colLeft), text = cl(innerWidth < 1200 ? 4 : 3), R = (e) => e.getBoundingClientRect(), rd = Math.round, q = (s) => document.querySelector(s);
        const wrap = q('header.wrap'), right = R(wrap).right - parseFloat(getComputedStyle(wrap).paddingRight), lead = q('.page-head .lead');
        const lines = (e) => rd((R(e).height - parseFloat(getComputedStyle(e).paddingTop)) / parseFloat(getComputedStyle(e).lineHeight));
        const hs = [...document.querySelectorAll('.prose > h2')].map((h) => { const n = h.nextElementSibling; return { t: h.textContent.slice(0, 24), n: lines(h), l: rd(R(h).left - cl(1)), gap: rd(R(n).top - R(h).bottom), nl: rd(R(n).left - text), above: h.previousElementSibling ? rd(R(h).top - R(h.previousElementSibling).bottom) : null }; });
        const k = q('.keep .sec-head'), kh = k && R(k.querySelector('h2')), kr = k && R(q('.keep .rows'));
        return { lead: !!lead, leadL: lead && rd(R(lead).left - text), leadGap: lead && rd(right - R(lead).right), hs, keep: k && { one: lines(k.querySelector('h2')) === 1, gap: rd(kr.top - kh.bottom), l: rd(kh.left - cl(1)), dek: !!k.querySelector('.dek') } }; }, colLeft.toString());
      if (w < 1024 && (r.lead || path !== '/work/')) ok(`tablet ${w} ${L}${path}: the lead runs from column 4 to the right edge`, Math.abs(r.leadL) <= 1 && Math.abs(r.leadGap) <= 1, `l=${r.leadL} r=${r.leadGap}`);
      if (/^\/work\/(?!baze)./.test(path)) { const bad = r.hs.filter((h) => h.n > 2 || Math.abs(h.l) > 1 || h.gap < 16 || h.gap > 32 || Math.abs(h.nl) > 1 || (h.above !== null && Math.abs(h.above - 128) > 2));
        ok(`tablet ${w} ${L}${path}: section headings sit above their text on column 1, two lines at most, 128 under what came before`, r.hs.length > 1 && !bad.length, bad.length ? JSON.stringify(bad) : `${r.hs.length} headings`); }
      if (r.keep) ok(`tablet ${w} ${L}${path}: Keep reading is one line on column 1, over its rows, with nothing under it`, r.keep.one && r.keep.gap >= 16 && r.keep.gap <= 64 && Math.abs(r.keep.l) <= 1 && !r.keep.dek, JSON.stringify(r.keep));
    }
    await p.close();
  }
  for (const w of [1344, 1366, 1440]) {
    const p = await mk({ w, h: 900 });
    for (const L of ['', '/ko']) for (const path of ['/work/baze/', '/about/', '/work/attention/', ...LISTED.map((x) => `/work/${x}/`)]) {
      await p.goto(B + L + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const hs = await p.evaluate((colLeft) => { const cl = eval(colLeft), R = (e) => e.getBoundingClientRect(), rd = Math.round;
        return [...document.querySelectorAll('.prose > h2, .essay-block > .col-head')].map((h) => { const n = h.nextElementSibling, r = document.createRange(); r.selectNodeContents(h); const box = r.getBoundingClientRect();
          return { t: h.textContent.slice(0, 24), n: rd((R(h).height - parseFloat(getComputedStyle(h).paddingTop)) / parseFloat(getComputedStyle(h).lineHeight)), l: rd(R(h).left - cl(1)), over: Math.max(0, rd(box.right - R(n).left)), nl: rd(R(n).left - cl(3)), beside: R(n).top < R(h).bottom }; }); }, colLeft.toString());
      const bad = hs.filter((h) => h.n > 3 || Math.abs(h.l) > 1 || h.over || Math.abs(h.nl) > 1 || !h.beside);
      ok(`wide ${w} ${L}${path}: a section heading sits beside its text, three lines at most, and the text is on column 3`, hs.length > 1 && !bad.length, bad.length ? JSON.stringify(bad) : `${hs.length} headings`);
    }
    await p.close();
  }
};
