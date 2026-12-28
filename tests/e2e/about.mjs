import { B, sleep, ok, mk } from '../helpers.mjs';

// About's drawings (2026-12-28): the page is built with all of them, the song's dandelion plays once and again when asked, keeps off
// the text and inside the window, and the map says where each move went
export default async () => {
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1024, 800, false], [820, 1100, false], [768, 1024, false], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }), tag = `about ${w} ${L || '/en'}`;
    // at rest: everything's there, nothing is over anything
    await p.goto(B + L + '/about/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(200);
    const s = await p.evaluate(() => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      const lines = [...document.querySelectorAll('.me .lead > p')].flatMap((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom })); });
      const plant = [...document.querySelectorAll('.dandelion .rest path')].map(R), names = [...document.querySelectorAll('.route text')].map((e) => ({ name: e.textContent, ...R(e), px: parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a })), map = R(document.querySelector('.route svg'));
      const dots = [...document.querySelectorAll('.doodle')].map((e) => ({ n: e.querySelectorAll('path').length, mid: (R(e).t + R(e).b) / 2, word: (() => { const r = [...e.closest('.nowrap').getClientRects()]; return r.length === 1 && (r[0].top + r[0].bottom) / 2; })() }));
      return { over: document.documentElement.scrollWidth - innerWidth, plant: plant.length, off: plant.filter((q) => q.l < 0 || q.r > innerWidth || lines.some((l) => hit(q, l))).length, names: names.map((n) => n.name), px: Math.min(...names.map((n) => n.px)),
        cross: names.flatMap((a, i) => names.slice(i + 1).filter((b) => hit({ ...a, t: a.t + 4, b: a.b - 4 }, b)).map((b) => a.name + '/' + b.name)), out: names.filter((n) => n.l < Math.max(0, map.l - 1) || n.r > Math.min(innerWidth, map.r + 1)).map((n) => n.name),
        lined: names.filter((n) => [...document.querySelectorAll('.hops path')].some((h) => { const m = h.getScreenCTM(), k = n.b - n.t; for (let d = 0, end = h.getTotalLength(); d <= end; d++) { const q = h.getPointAtLength(d).matrixTransform(m); if (q.x > n.l && q.x < n.r && q.y > n.t + k * .2 && q.y < n.b - k * .24) return true; } return false; })).map((n) => n.name),
        hops: document.querySelectorAll('.hops path').length, alt: document.querySelector('.route svg').getAttribute('aria-label'), role: document.querySelector('.route svg').getAttribute('role'), dots,
        song: document.querySelector('#song').href, quiet: [...document.querySelectorAll('.doodle, .dandelion')].every((e) => e.getAttribute('aria-hidden') === 'true') };
    });
    ok(`${tag}: at rest the dandelion is a seed head, inside the window and off the text`, s.plant > 5 && !s.off && s.over <= 0, JSON.stringify([s.plant, s.off, s.over]));
    ok(`${tag}: the three small drawings are there, each on the line of its word, and a screen reader skips them all`, s.dots.length === 3 && s.dots.every((d) => d.n > 0 && d.word && Math.abs(d.mid - d.word) < 8) && s.quiet, JSON.stringify(s.dots));
    ok(`${tag}: the map has four moves and six names, none over another, on a line or cut off, none under 13px, and says itself in words`, s.hops === 4 && s.names.length === 6 && !s.lined.length && !s.cross.length && !s.out.length && s.px >= 13 && s.role === 'img' && s.names.every((n) => s.alt.includes(n)), JSON.stringify([s.names, s.cross, s.lined, s.out, s.px]));
    ok(`${tag}: the song's link goes to the song`, /music\.apple\.com\/.*\/dandelion\/1706693579\?i=1706693580$/.test(s.song), s.song);
    await p.close();
    if (L && w !== 390) continue;

    // playing: nothing on the page moves, no seed crosses the text or leaves the window, and it ends
    const q = await mk({ w, h, mobile }); await q.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    await q.evaluate(() => { document.querySelector('.dandelion').scrollIntoView({ block: 'center', behavior: 'instant' }); window.kinds = { max: 0, off: [], moved: 0, runs: 0 };
      const at = () => document.querySelector('#from').getBoundingClientRect().top + scrollY, y0 = at(), live = document.querySelector('.dandelion .live');
      new MutationObserver(() => { const ps = [...live.children]; if (!ps.length) { window.kinds.runs++; return; } window.kinds.max = Math.max(window.kinds.max, ps.length); if (at() !== y0) window.kinds.moved++;
        const lines = [...document.querySelectorAll('.me .lead > p')].flatMap((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; });
        for (const e of ps) { const r = e.getBoundingClientRect(); if (r.right > innerWidth || r.left < 0) window.kinds.off.push('window ' + Math.round(r.right)); if (lines.some((l) => r.left < l.right - 1 && l.left < r.right - 1 && r.top < l.bottom - 3 && l.top < r.bottom - 3)) window.kinds.off.push('text ' + Math.round(r.top)); }
      }).observe(live, { childList: true }); });
    await q.waitForFunction(() => window.kinds.runs === 1, { timeout: 20000 }).catch(() => {});
    const k = await q.evaluate(() => ({ ...window.kinds, off: [...new Set(window.kinds.off)].slice(0, 5), over: document.documentElement.scrollWidth - innerWidth, rest: getComputedStyle(document.querySelector('.dandelion .rest')).display }));
    ok(`${tag}: it plays once, off the text and inside the window, moves nothing and leaves nothing behind`, k.runs === 1 && k.max > 5 && !k.off.length && !k.moved && k.over <= 0 && k.rest === 'none', JSON.stringify(k));
    // and again: a mouse on the word, or a finger beside it; the link itself stays a link
    const spot = await q.evaluate(() => { const r = document.querySelector('#song').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: r.left + r.width / 2, y: r.top + r.height / 2, link: !!e.closest('#song'), px: document.querySelector('#song').closest('p').getBoundingClientRect().left + 20, py: document.querySelector('#song').closest('p').getBoundingClientRect().bottom - 8 }; });
    if (mobile) await q.touchscreen.tap(spot.px, spot.py); else await q.mouse.move(spot.x, spot.y);
    await sleep(900); const again = await q.evaluate(() => document.querySelector('.dandelion .live').childElementCount);
    ok(`${tag}: it plays again when you ${mobile ? 'tap beside' : 'point at'} the song, and the link is still what's under the pointer`, again > 0 && spot.link && q.url().endsWith(L + '/about/'), JSON.stringify([again, spot.link]));
    // leaving halfway stops it
    await q.evaluate(() => document.querySelector('.snav .links a').click()); await q.waitForFunction(() => /baze/.test(location.pathname)); await sleep(500);
    ok(`${tag}: leaving halfway leaves nothing behind`, await q.evaluate(() => !document.querySelector('.dandelion')));
    await q.close();
  }
  // reduced motion: all of it drawn, none of it moving
  const r = await mk({ reduced: true }); await r.goto(B + '/about/', { waitUntil: 'networkidle0' }); const shot = () => r.evaluate(() => ({ html: document.querySelector('main').innerHTML, rest: getComputedStyle(document.querySelector('.dandelion .rest')).display, hop: getComputedStyle(document.querySelector('.hops path')).visibility }));
  const a = await shot(); await sleep(2500); const b = await shot();
  ok('about: with reduced motion the seed head and the map are there from the start and nothing moves', a.html === b.html && a.rest !== 'none' && a.hop === 'visible', a.rest + ' ' + a.hop); await r.close();
  // on paper: the seed head, not a frame of the animation
  const pr = await mk(); await pr.goto(B + '/about/', { waitUntil: 'networkidle0' }); await sleep(3000); await pr.emulateMediaType('print');
  const pa = await pr.evaluate(() => ({ rest: getComputedStyle(document.querySelector('.dandelion .rest')).display, live: getComputedStyle(document.querySelector('.dandelion .live')).display, hop: getComputedStyle(document.querySelector('.hops path:last-child')).strokeDasharray }));
  ok('about: on paper the dandelion is its seed head and the map is whole', pa.rest !== 'none' && pa.live === 'none' && pa.hop === 'none', JSON.stringify(pa)); await pr.close();
};
