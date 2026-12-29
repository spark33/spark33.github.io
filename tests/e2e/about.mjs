import { B, sleep, ok, mk } from '../helpers.mjs';

// About's drawings (2026-12-28): the page is built with all of them, the song's dandelion plays once and again when asked, keeps off
// the text and inside the window, and the map says where each move went. The library has the same drawings, still
// goes to another page the way a visitor does (the script stays, the page is swapped) and counts how often what was on this one is drawn after that
const leave = async (p) => {
  await p.evaluate(() => { window.kept = { was: 0, after: 0 }; const seen = new MutationObserver((l) => { window.kept[document.querySelector('.about-page') ? 'was' : 'after'] += l.length; });
    for (const e of document.querySelectorAll('.dandelion .live, .doodle svg')) seen.observe(e, { childList: true }); });
  await sleep(700); await p.evaluate(() => document.querySelector('.snav .links a').click()); await p.waitForFunction(() => /\/work\//.test(location.pathname) && !document.querySelector('.about-page')); await sleep(300);
  return p.evaluate(async () => { const k = window.kept; if (!k) return { same: false }; k.after = 0; await new Promise((r) => setTimeout(r, 1200)); return { same: true, ...k }; });
};

export default async () => {
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1200, 800, false], [1024, 800, false], [820, 1100, false], [768, 1024, false], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }), tag = `about ${w} ${L || '/en'}`;
    // at rest: everything's there, nothing is over anything
    await p.goto(B + L + '/about/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(200);
    const s = await p.evaluate(() => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      const lines = [...document.querySelectorAll('.about-page .lead > p')].flatMap((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom })); });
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
    // the photos: all there, off the words and the plant, the first one showing, and nothing to press
    const f = await p.evaluate(() => {
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      const box = document.querySelector('.photos'), at = R(box), imgs = [...box.querySelectorAll('img')], h = document.createRange(); h.selectNodeContents(document.querySelector('.about-page h1'));
      return { loaded: imgs.every((i) => i.complete && i.naturalWidth === 960), files: new Set(imgs.map((i) => i.src)).size, n: imgs.length, top: imgs.filter((i) => +getComputedStyle(i).opacity === 1).length === 1 && getComputedStyle(imgs[0]).opacity === '1', alts: imgs.map((i) => i.alt).filter(Boolean).length, w: at.r - at.l, in: at.l >= 0 && at.r <= innerWidth,
        first: Math.abs(R(imgs[0]).l - at.l) < 1, hits: [R(h), R(document.querySelector('.lead')), ...[...document.querySelectorAll('.dandelion .rest path')].map(R)].filter((q) => hit(at, q)).length, runs: box.getAnimations({ subtree: true }).length, press: box.querySelectorAll('button, a, [tabindex]').length };
    });
    ok(`${tag}: three photos beside the hello, loaded, off the words and the plant, one name for a screen reader; held still they show the first`, f.loaded && f.files === 3 && f.n === 3 && f.top && f.alts === 1 && f.in && f.w >= 140 && f.first && !f.hits && !f.runs && !f.press, JSON.stringify(f));
    await p.close();
    if (L && w !== 390 && w !== 1440) continue;

    // playing: nothing on the page moves, no seed crosses the text or leaves the window, and it ends
    const q = await mk({ w, h, mobile }); await q.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    await q.evaluate(() => { document.querySelector('.dandelion').scrollIntoView({ block: 'center', behavior: 'instant' }); window.kinds = { max: 0, off: [], moved: 0, runs: 0, late: 0, pens: [] };
      const at = () => document.querySelector('#from').getBoundingClientRect().top + scrollY, y0 = at(), live = document.querySelector('.dandelion .live');
      new MutationObserver(() => { const ps = [...live.children], k = window.kinds; if (!ps.length) { k.runs++; k.to = performance.now(); return; } if (k.runs) k.late++; k.from ??= performance.now();
        for (const e of ps) { const c = e.style.stroke; if (!k.pens.includes(c)) k.pens.push(c); } window.kinds.max = Math.max(window.kinds.max, ps.length); if (at() !== y0) window.kinds.moved++;
        const lines = [...document.querySelectorAll('.about-page .lead > p')].flatMap((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; });
        const ph = document.querySelector('.photos').getBoundingClientRect();
        for (const e of ps) { const r = e.getBoundingClientRect(); if (r.left < ph.right && ph.left < r.right && r.top < ph.bottom && ph.top < r.bottom) window.kinds.off.push('photo ' + Math.round(ph.bottom - r.top)); if (r.right > innerWidth || r.left < 0) window.kinds.off.push('window ' + Math.round(r.right)); if (lines.some((l) => r.left < l.right - 1 && l.left < r.right - 1 && r.top < l.bottom - 3 && l.top < r.bottom - 3)) window.kinds.off.push('text ' + Math.round(r.top)); }
      }).observe(live, { childList: true }); });
    await q.waitForFunction(() => window.kinds.runs === 1, { timeout: 20000 }).catch(() => {});
    await sleep(2500); // long enough for a second run to show, if there were one
    const k = await q.evaluate(() => ({ ...window.kinds, off: [...new Set(window.kinds.off)].slice(0, 5), over: document.documentElement.scrollWidth - innerWidth, rest: getComputedStyle(document.querySelector('.dandelion .rest')).display }));
    ok(`${tag}: it plays once, off the text and inside the window, moves nothing and leaves nothing behind`, k.runs === 1 && !k.late && k.max > 5 && !k.off.length && !k.moved && k.over <= 0 && k.rest === 'none', JSON.stringify(k));
    ok(`${tag}: by itself it's over within five seconds, the whole story in it: the stem, the flower, then the seeds`, k.to - k.from > 3000 && k.to - k.from < 5000 && k.pens.map((c) => /code-text|hilite|note/.exec(c)?.[0]).filter(Boolean).join() === 'code-text,hilite,note', `${Math.round(k.to - k.from)}ms ${k.pens}`);
    // and again: a mouse on the word, or a finger beside it; the link itself stays a link
    const spot = await q.evaluate(() => { const r = document.querySelector('#song').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { x: r.left + r.width / 2, y: r.top + r.height / 2, link: !!e.closest('#song'), px: document.querySelector('#song').closest('p').getBoundingClientRect().left + 20, py: document.querySelector('#song').closest('p').getBoundingClientRect().bottom - 8 }; });
    if (mobile) await q.touchscreen.tap(spot.px, spot.py); else await q.mouse.move(spot.x, spot.y);
    await sleep(900); const again = await q.evaluate(() => document.querySelector('.dandelion .live').childElementCount);
    ok(`${tag}: it plays again when you ${mobile ? 'tap beside' : 'point at'} the song, and the link is still what's under the pointer`, again > 0 && spot.link && q.url().endsWith(L + '/about/'), JSON.stringify([again, spot.link]));
    // leaving halfway stops it: the drawing that's left behind isn't drawn on any more
    const kept = await leave(q);
    ok(`${tag}: leaving halfway stops the dandelion's timer`, kept.same && kept.was > 0 && !kept.after, JSON.stringify(kept));
    await q.close();
  }
  // the photos change by themselves: each is whole for five seconds, then the next fades in, nothing moves, and all of it with reduced motion too
  for (const [w, h, mobile] of [[1440, 900, false], [768, 1024, false], [390, 844, true]]) for (const reduced of [false, true]) {
    const c = await mk({ w, h, mobile, reduced }); await c.goto(B + '/about/', { waitUntil: 'networkidle0' });
    const m = await c.evaluate(async () => {
      const imgs = [...document.querySelectorAll('.photos img')], as = imgs.flatMap((i) => i.getAnimations()); if (as.length !== 2) return { n: as.length };
      const runs = as.every((a) => a.playState === 'running'), t0 = as[0].currentTime; await new Promise((r) => setTimeout(r, 500)); const goes = as[0].currentTime > t0; as.forEach((a) => a.pause());
      const top = () => document.querySelector('#from').getBoundingClientRect().top, y = top(), box = document.querySelector('.photos').getBoundingClientRect();
      const see = (t) => { as.forEach((a) => { a.currentTime = t; }); const o = imgs.map((i) => +getComputedStyle(i).opacity), k = o.findLastIndex((x) => x > 0); return o[k] === 1 ? k : 'fade'; };
      const { duration, iterations } = as[0].effect.getTiming();
      return { runs, goes, forever: iterations === Infinity, seen: [0, 4900, 5400, 5900, 10700, 11200, 11700, 16500, 17000, duration - .01].map(see).join(), same: imgs.every((i) => { const r = i.getBoundingClientRect(); return Math.abs(r.left - box.left) < 1 && Math.abs(r.top - box.top) < 1 && Math.abs(r.width - box.width) < 1 && Math.abs(r.height - box.height) < 1; }), still: top() === y };
    });
    ok(`about ${w}${reduced ? ' reduced motion' : ''}: the three photos take turns by themselves, five seconds each, in one place`, m.runs && m.goes && m.forever && m.seen.startsWith('0,0,fade,1,1,fade,2,2,fade,') && m.same && m.still, JSON.stringify(m));
    await c.close();
  }
  // the three small drawings: each moves, for about three seconds, and ends as the page was built. Leaving in the middle stops them too
  // the ball turns all the way, so nearly every frame is new; the controller repeats four (its two buttons go down in turn), the puzzle piece twelve
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const d = await mk({ w, h, mobile });
    await d.evaluateOnNewDocument(() => { window.small = []; document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.doodle svg').forEach((e, i) => {
      const o = window.small[i] = { built: e.innerHTML, looks: new Set(), n: 0 }; new MutationObserver(() => { o.n++; o.looks.add(e.innerHTML); o.from ??= performance.now(); o.to = performance.now(); }).observe(e, { childList: true }); })); });
    await d.goto(B + '/about/', { waitUntil: 'networkidle0' }); await d.evaluate(() => document.querySelector('.doodle').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(6000);
    const read = () => d.evaluate(() => window.small.map((o, i) => ({ n: o.n, looks: o.looks.size, ms: Math.round(o.to - o.from), end: document.querySelectorAll('.doodle svg')[i].innerHTML === o.built })));
    const one = await read(); await sleep(1500); const two = await read();
    ok(`about ${w}: each of the three small drawings moves for about three seconds, then sits still as it was built`, one.length === 3 && one.every((o, i) => o.looks >= [20, 4, 10][i] && o.ms > 2000 && o.ms < 4500 && o.end && two[i].n === o.n), JSON.stringify([one, two.map((o) => o.n)]));
    await d.goto(B + '/about/', { waitUntil: 'networkidle0' }); await d.evaluate(() => document.querySelector('.doodle').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(500);
    const kept = await leave(d); ok(`about ${w}: leaving while the small drawings move stops them`, kept.same && kept.was > 0 && !kept.after, JSON.stringify(kept)); await d.close();
  }
  // without the script's file the seed head shows; in the library it does too, opened by itself or from About, and there it stays
  const there = (p) => p.evaluate(() => [...document.querySelectorAll('.dandelion')].map((e) => { const g = e.querySelector('.rest'), c = getComputedStyle(g), r = g.getBoundingClientRect(); return c.display !== 'none' && c.visibility === 'visible' && r.width > 20 && r.height > 50 && !e.querySelector('.live').childElementCount; }));
  const no = await mk(); let cut = 0; await no.setRequestInterception(true); no.on('request', (q) => { if (/_astro\/About\.[^/]*\.js/.test(q.url())) { cut++; q.respond({ contentType: 'text/javascript', body: '' }); } else q.continue(); });
  await no.goto(B + '/about/', { waitUntil: 'networkidle0' }); await sleep(1500); const alone = await there(no);
  ok("about: when the drawings' script doesn't arrive the seed head is there", cut > 0 && alone.length === 1 && alone[0], JSON.stringify([cut, alone])); await no.close();
  for (const L of ['', '/ko']) {
    const l = await mk(); await l.goto(B + L + '/library/', { waitUntil: 'load' }); await sleep(1500); const direct = await there(l);
    ok(`${L}/library/: the dandelion is there, as a seed head`, direct.length > 0 && direct.every(Boolean), JSON.stringify(direct));
    await l.goto(B + L + '/about/', { waitUntil: 'networkidle0' }); await l.evaluate((u) => { window.same = 1; const a = document.createElement('a'); a.href = u; document.querySelector('main').append(a); a.click(); }, L + '/library/');
    await l.waitForFunction(() => document.querySelector('.lib-part')); await l.evaluate(() => document.querySelector('.dandelion').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(2500);
    const from = await there(l); ok(`${L}/library/, from About: it's there and stays still`, from.length > 0 && from.every(Boolean) && await l.evaluate(() => window.same === 1), JSON.stringify(from)); await l.close();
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
