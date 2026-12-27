import { B, sleep, ok, mk } from '../helpers.mjs';

// The missing screen (2026-12-26): the grid's own row, its empty cell, and an arrow from it to a sketch whose numbers agree with each other
export default async () => {
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }), tag = `song ${w} ${L || '/en'}`; await p.goto(B + L + '/writing/data-model/', { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.querySelector('.song').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(900);
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const f = document.querySelector('.song'), F = f.getBoundingClientRect(), scr = f.querySelector('.song-screen'), S = scr.getBoundingClientRect(), R = f.querySelector('.song-row').getBoundingClientRect(), q = f.querySelector('.ask-me [data-pen]').getBoundingClientRect(), t = (e) => [...e.childNodes].filter((n) => n.className !== 'sr-only' && !n.ownerSVGElement && n.nodeName !== 'svg').map((n) => n.textContent).join('').trim();
      const bad = [], ink = []; const walk = document.createTreeWalker(f, 4); while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('.sr-only')) continue; const r = document.createRange(); r.selectNodeContents(n); const inS = scr.contains(e);
        for (const b of r.getClientRects()) { if (b.right > (inS ? S.right - 12 : F.right + 1) || b.left < (inS ? S.left + 12 : F.left - 1)) bad.push(n.data); if (!e.closest('figcaption')) ink.push([n.data, b.left, b.top, b.right, b.bottom]); } if (parseFloat(getComputedStyle(e).fontSize) < 14) bad.push('small ' + n.data); }
      // the arrow's outline, point by point
      const pts = [...f.querySelectorAll('.ask-me svg.pen path')].flatMap((e) => { const m = e.getScreenCTM(); return [...(e.getAttribute('d') || '').matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [+x + m.e, +y + m.f]); }), qm = q.top + q.height / 2, crossed = [];
      for (const [x, y] of pts) for (const [n, l, tt, r, b] of ink) if (x > l && x < r && y > tt + 3 && y < b - 3) crossed.push(n);
      const near = (d) => (pts.length ? Math.round(Math.min(...pts.map(d))) : null), start = near(([x, y]) => Math.hypot(x - q.right, y - qm)), side = near(([x]) => S.left - x), over = near(([, y]) => S.top - y), low = pts.reduce((z, x) => (x[1] > z[1] ? x : z), [0, 0])[0];
      const row = [...document.querySelectorAll('.crrud tbody tr')].find((r) => r.querySelector('.gap')), heads = [...document.querySelectorAll('.crrud thead th')].slice(1).map((e) => e.textContent), bars = [...f.querySelectorAll('.song-screen li')].map((e) => ({ y: +t(e.lastElementChild), n: +t(e.querySelector('b')), h: e.querySelector('i').getBoundingClientRect().height, w: e.getBoundingClientRect().width, yw: e.lastElementChild.getBoundingClientRect().width, most: e.className === 'most' }));
      return { bad, crossed: [...new Set(crossed)], side: S.left > R.right, under: S.top > R.bottom, start, end: [side, over, low], S: [S.left, S.top, S.right, S.bottom], len: pts.length,
        same: f.querySelector('.song-row b').textContent === row.querySelector('th').textContent && [...f.querySelectorAll('.song-row dt')].map(t).join() === heads.join() && [...f.querySelectorAll('.song-row dd')].map((e) => e.textContent).join() === [...row.querySelectorAll('td')].map((e) => e.textContent).join(),
        bars, stats: [...f.querySelectorAll('.song-screen dd')].map((e) => e.textContent), most: f.querySelector('.song-most').textContent, cap: f.querySelector('figcaption').textContent, over: document.documentElement.scrollWidth - innerWidth }; });
    const top = m.bars.reduce((a, b) => (b.n > a.n ? b : a), { n: 0 }), wide = w >= 768;
    ok(`${tag}: the row is the grid's, word for word, ${wide ? 'beside' : 'over'} the screen`, m.same && (wide ? m.side : m.under), JSON.stringify([m.same, m.side, m.under]));
    ok(`${tag}: an arrow from the question mark to the edge of the screen, over no word`, m.len > 40 && m.start >= 4 && m.start <= 12 && !m.crossed.length && (wide ? m.end[0] >= 3 && m.end[0] <= 12 : m.end[1] >= 3 && m.end[1] <= 12 && m.end[2] > m.S[0] && m.end[2] < m.S[2]), JSON.stringify([m.start, m.end, m.S, m.crossed]));
    ok(`${tag}: the made-up numbers add up, the tallest year is the one it names, and the caption says they're made up`, m.bars.reduce((a, b) => a + b.n, 0) === parseInt(m.stats[1]) && m.stats[0].includes(m.bars[0].y) && m.bars.every((x, i) => !i || x.y === m.bars[i - 1].y + 1) && m.bars.every((x) => Math.abs(x.h / x.n - top.h / top.n) < .02 && x.most === (x === top)) && m.most.includes(top.y) && /made up|지어낸/.test(m.cap), JSON.stringify([m.bars, m.stats, m.most]));
    ok(`${tag}: nothing under 14px, out of its box or past the page; each year keeps to its bar`, !m.bad.length && m.over <= 0 && m.bars.every((x) => x.yw <= x.w + .5), JSON.stringify([m.bad, m.over, m.bars.map((x) => [x.yw, x.w])]));
    if (w === 1440) { const c = await p.createCDPSession(); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-color-scheme', value: 'dark' }] });
      const g = await p.evaluate(() => [matchMedia('(forced-colors:active)').matches, ...['.most i', 'li:not(.most) i'].map((q) => getComputedStyle(document.querySelector('.song-screen ' + q)).backgroundColor), getComputedStyle(document.body).backgroundColor]);
      ok(`${tag}: the bars still show when the system picks the colors`, g[0] && g[1] !== g[2] && !g.slice(1, 3).some((x) => x === g[3] || /17, 17, 17/.test(x)), g.join(' | ')); }
    await p.close();
  }
};
