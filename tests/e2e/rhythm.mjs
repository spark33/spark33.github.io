import { B, LISTED, ok, mk } from '../helpers.mjs';

// The space around a figure (2026-12-26): one group gap over it and the same under it, a block gap before a section, and a
// code block sits like a paragraph. Grid margins add up, so an old bottom margin shows here as a wider gap
export default async () => {
  for (const [w, h, mobile, group, block, inn] of [[1440, 900, false, 64, 128, 24], [1200, 800, false, 64, 128, 24], [1100, 800, false, 64, 128, 24], [390, 844, true, 48, 80, 16]]) {
    const p = await mk({ w, h, mobile });
    for (const L of ['', '/ko']) for (const x of ['attention', ...LISTED]) {
      await p.goto(`${B}${L}/writing/${x}/`, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(() => { const kids = [...document.querySelectorAll('.prose > *')].filter((e) => e.getClientRects().length), R = (e) => e.getBoundingClientRect(), out = [];
        kids.forEach((e, i) => { const pre = e.matches('pre'); if (!pre && !e.matches('figure, p.slot, p:has(> img:only-child)')) return; const a = kids[i - 1], z = kids[i + 1], t = (e.className || e.tagName) + ' ' + i;
          const b = kids[i - 2], head = b && b.tagName === 'H2' && innerWidth >= 1200 ? R(b).bottom : 0, sn = a && a.querySelector('.sn');
          if (a && a.tagName !== 'H2') out.push({ t, side: 'over', pre, g: Math.round(R(e).top - Math.max(R(a).bottom, head)), note: !!sn && getComputedStyle(sn).display !== 'none' });
          if (z) out.push({ t, side: z.tagName === 'H2' ? 'section' : 'under', pre, g: Math.round(R(z).top - R(e).bottom) }); });
        return out; });
      // a heading beside its text can be the taller of the two, so its row ends at the lower one. The old margin came back as a wider gap UNDER,
      // which has no such allowance; a long margin note can hold the paragraph open, so over a figure a note allows more, never less
      const bad = r.filter((o) => { const want = o.side === 'section' ? block : o.pre ? inn : group; return o.note ? o.g < want - 1 : Math.abs(o.g - want) > 1; });
      ok(`rhythm ${w} ${L}/writing/${x}/: the same space over and under every figure, a block gap before a section`, !bad.length && (x === 'attention' || r.length > 1), bad.length ? JSON.stringify(bad) : `${r.length} gaps`);
    }
    await p.close();
  }
};
