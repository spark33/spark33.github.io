import { B, PAGES, sleep, launch, ok, mk, audit } from '../helpers.mjs';

// The reader's own text size (2026-12-26): a browser set to larger text gets larger type on every page, and the layout for that much room
export default async () => {
  const all = [...PAGES, '/resume/', '/under-construction/'], font = (p) => p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p') || document.body).fontSize));
  // lines of text whose letters cross, and names wider than their box in the model drawing
  const crossed = () => { const R = [], out = [], w = document.createTreeWalker(document.body, 4);
    while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('.sr-only, script, style, noscript, [hidden], .skip, sup, dialog')) continue; const c = getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity === 0) continue;
      const g = document.createRange(), s = parseFloat(c.fontSize) * .35; g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 2) { const y = (q.top + q.bottom) / 2; R.push([q.left, y - s, q.right, y + s, n]); } }
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const [a, b] = [R[i], R[j]]; if (a[4] !== b[4] && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 3 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 3) out.push(`${a[4].data.trim().slice(0, 20)} × ${b[4].data.trim().slice(0, 20)}`); }
    for (const s of document.querySelectorAll('.model svg')) { const r = [...s.querySelectorAll('.nouns rect')]; [...s.querySelectorAll('.nouns text')].forEach((t, i) => { const a = t.getBoundingClientRect(), b = r[i].getBoundingClientRect(); if (a.width && (a.left < b.left + 2 || a.right > b.right - 2)) out.push(t.textContent + ' fills its box'); }); }
    const band = document.querySelector('.sday ol'); if (band) for (const h of document.querySelectorAll('.sday .hours span')) { const q = h.getBoundingClientRect(), s = parseFloat(getComputedStyle(h).fontSize) * .35; if ((q.top + q.bottom) / 2 + s > band.getBoundingClientRect().top) out.push(h.textContent + ' under the bar'); }
    return [...new Set(out)].slice(0, 5); };
  const at = async (p, path) => { await p.goto(B + path + '?still=1', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await sleep(150); };
  await Promise.all([[24, 1920, 1080, false], [24, 1440, 900, false], [32, 1440, 900, false], [20, 390, 844, true]].map(async ([size, w, h, mobile]) => {
    const big = await launch(`--blink-settings=defaultFontSize=${size}`), k = size / 16;
    const p = await mk({ w, h, mobile, ctx: big }), q = await mk({ w: Math.round(w / k), h: Math.round(h / k), mobile });
    for (const path of all) { await at(p, path); await at(q, path);
      // the same page in a window that much smaller is what zooming in shows, so the type has to match it
      const [a, b, o] = [await font(p), await font(q), await p.evaluate(audit)];
      const hit = await p.evaluate(crossed);
      ok(`text at ${size}px, ${w} wide, ${path}: the type grows with it, nothing runs off the page and no words cross`, Math.abs(a - b * k) < .6 && o.sw <= o.W + 1 && !o.n && !hit.length, JSON.stringify({ type: a, zoomed: +(b * k).toFixed(1), over: o.over, hit })); }
    await big.close(); await q.close(); }));
};
