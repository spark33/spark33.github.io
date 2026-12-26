import { B, ok, mk } from '../helpers.mjs';

// The case study's numbers link to where they're public (2026-12-26), each language to its own article, and renewals are said the way the release says them
export default async () => {
  for (const L of ['', '/ko']) for (const [w, mobile] of [[1440, false], [390, true], [320, true]]) {
    const p = await mk({ w, h: 844, mobile }); await p.goto(B + L + '/work/baze/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => { const r = document.querySelector('#result'), a = [...r.querySelectorAll('.t-small a')]; return { href: a.map((x) => x.href), lines: a.map((x) => x.getClientRects().length), safe: a.every((x) => x.target === '_blank' && /noopener/.test(x.rel)), text: r.textContent, over: document.documentElement.scrollWidth - innerWidth }; });
    ok(`sources ${w} ${L || '/en'}: both releases are linked, in this language, neither date broken over two lines`, m.href.join() === (L ? ['1120178', '1122024'] : ['en/1120194', 'en/1122031']).map((x) => `https://www.venturesquare.net/${x}/`).join() && m.safe && m.lines.every((n) => n === 1) && m.over <= 0 && /100%/.test(m.text), JSON.stringify({ ...m, text: undefined }));
    await p.close();
  }
};
