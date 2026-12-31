import { B, sleep, ok, mk } from '../helpers.mjs';

// The color essay's pictures (2026-12-27): sharp on a 2x screen, small on a phone (230KB, 275KB since 2026-12-28 for the Personalize pair, 310KB for the Studio one, 350KB for the film's picture, 500KB since 2026-12-31, whole: they load as you reach them), and no picture drawn past its own pixels
const sharpness = async () => {
  for (const L of ['', '/ko']) for (const [w, h, mobile, dpr] of [[1440, 900, false, 1], [1440, 900, false, 2], [820, 1180, true, 2], [390, 844, true, 3], [390, 844, true, 2]]) {
    const p = await mk({ w, h, mobile }); await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: dpr }); await p.goto(B + L + '/work/palette/?still=1', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { const o = []; for (const i of document.querySelectorAll('.post img')) { i.loading = 'eager'; i.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode(); const f = new Image(); f.src = i.currentSrc; await f.decode(); const b = i.getBoundingClientRect();
        o.push({ f: new URL(i.currentSrc).pathname.split('/').at(-1), w: Math.round(b.width), nat: f.naturalWidth, top: Math.round(b.top + scrollY), left: Math.round(b.left), kb: Math.round((await (await fetch(i.currentSrc)).blob()).size / 1024) }); } return o; });
    const big = m.filter((x) => /^(baze-co|mindlogic|factchat-2026)/.test(x.f)), modal = m.filter((x) => /^modal/.test(x.f)), btn = m.filter((x) => /^factchat-buttons/.test(x.f));
    ok(`pictures ${w}@${dpr} ${L || '/en'}: three pages with enough pixels for the screen${mobile && w < 768 ? ', from the small files' : ''}`, big.length === 3 && big.every((x) => x.nat >= Math.min(x.w * dpr, 2624) - 1 && (w > 767 || /-1200\.webp$/.test(x.f))) && btn.length === 2 && btn.every((x) => x.nat === 952), JSON.stringify(big.concat(btn)));
    ok(`pictures ${w}@${dpr} ${L || '/en'}: the two dialogs side by side, at most their own size`, modal.length === 2 && modal.every((x) => x.w <= 368) && modal[0].top === modal[1].top && modal[1].left > modal[0].left + modal[0].w, JSON.stringify(modal));
    if (w < 768) ok(`pictures ${w}@${dpr} ${L || '/en'}: all of them come to less than 500KB`, m.reduce((n, x) => n + x.kb, 0) < 500, m.map((x) => x.f + ' ' + x.kb).join());
    if (w < 768) { const v = await p.evaluate(async () => { document.querySelector('.pbody > .lead a.zoom').click(); const i = document.querySelector('.viewer img'), o = [/-1200\.webp/.test(i.style.background)]; await i.decode(); o.push(/baze-co(-en)?\.webp$/.test(i.currentSrc), i.naturalWidth === 2880); return o; }); ok(`pictures ${w}@${dpr} ${L || '/en'}: the viewer opens the big file, with the small one in its place until it's there`, v.every(Boolean), v.join()); }
    await p.close();
  }
};

// Whole at every width (Sean, 2026-12-31): a figure shows all of its capture on a phone too, never a part (but one, below) and never another file, and a note's
// arrow lands on its spot in it. A tap opens the capture on the part you can read (data-spot), that part as wide as the figure was
const PIECES = ['the-sheet', 'redesign-skill', 'palette', 'data-model'];
const whole = async () => {
  for (const L of ['', '/ko']) {
    const read = (p) => p.evaluate(async () => { const o = [];
      for (const a of document.querySelectorAll('main a.zoom')) { const i = a.querySelector('img'), f = i.closest('.figbox') || a; i.loading = 'eager'; i.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode();
        const r = i.getBoundingClientRect(), t = f.querySelector('.target')?.getBoundingClientRect(), ar = f.querySelector('.mnote svg.pen path')?.getBoundingClientRect(); // the arrow's line, without its head. The case study's notes are the home group's
        o.push({ src: new URL(i.currentSrc).pathname.split('/').at(-1), one: !a.querySelector('picture, source'), shape: Math.abs(r.width / r.height - i.getAttribute('width') / i.getAttribute('height')) < .02, target: !t || (t.left >= r.left && t.right <= r.right && t.top >= r.top && t.bottom <= r.bottom), arrow: a.closest('.case') ? true : t ? !!ar && ar.left >= r.left - 2 && ar.right <= r.right + 2 : !ar, reach: ar && !a.closest('.case') ? Math.round(ar.width) : null }); }
      return o; });
    const full = (c) => c.length && c.every((x) => x.one && x.shape && x.target && !/-phone/.test(x.src));
    for (const w of [320, 360, 390, 600, 768]) for (const path of ['/', '/work/baze/', ...PIECES.map((x) => `/work/${x}/`)]) { const p = await mk({ w, h: 844, mobile: w < 768 }); await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' }); const c = await read(p);
      ok(`pictures ${w} ${L}${path}: every capture is whole, and a note points inside its picture`, full(c) && (w > 390 || c.every((x) => x.arrow && (x.reach === null || x.reach >= 32))), JSON.stringify(c)); await p.close(); }
    let p = await mk({ w: 390, h: 844, mobile: true });
    for (const [path, n] of [['/work/baze/', 1], ['/work/the-sheet/', 4], ['/work/redesign-skill/', 4], ['/work/palette/', 2], ['/work/data-model/', 1]]) { await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' });
      const v = await p.evaluate(async () => { const o = []; for (const s of document.querySelectorAll('main a.zoom img[data-spot]')) { s.scrollIntoView({ block: 'center', behavior: 'instant' }); s.loading = 'eager'; await s.decode(); const a = s.closest('a'), f = (a.dataset.part === undefined ? s : a).getBoundingClientRect(); a.click(); const i = document.querySelector('.viewer img'); await i.decode();
          const [x, y, w, h] = s.dataset.spot.split(' ').map(Number), v = i.getBoundingClientRect(), sc = document.querySelector('.viewer .vscroll').getBoundingClientRect(), top = v.top + y * v.height, end = top + h * v.height;
          o.push({ file: new URL(i.src).pathname === a.getAttribute('href') && i.naturalWidth === +i.getAttribute('width'), size: Math.abs(v.width - Math.min(i.naturalWidth, f.width / w)) <= 1, left: Math.abs(v.left + x * v.width - f.left) <= 1 || v.left + v.width <= innerWidth + 1, seen: end <= sc.bottom + 1 && (top >= sc.top - 1 || end - top > sc.height), px: +(v.width / i.naturalWidth).toFixed(2) }); document.querySelector('.vclose').click(); await new Promise((r) => setTimeout(r, 350)); } return o; });
      ok(`pictures 390 ${L}${path}: a tap opens the capture on its spot, as wide as the figure or at its own size, never under .4 of its pixels`, v.length === n && v.every((x) => x.file && x.size && x.left && x.seen && x.px >= .4), JSON.stringify(v)); }
    // the one exception: the plan check's two warning triangles (at 976,539 and 763,1120 of its 1600x1139) are too small whole, so a phone shows its spot
    for (const [w, part] of [[320, true], [390, true], [560, true], [561, false], [1440, false]]) { await p.setViewport({ width: w, height: 844, isMobile: w < 768, hasTouch: w < 768, deviceScaleFactor: 1 }); await p.goto(B + L + '/work/the-sheet/?still=1', { waitUntil: 'networkidle0' });
      const v = await p.evaluate(async () => { const all = [...document.querySelectorAll('a.zoom[data-part]')], a = all[0], i = a.querySelector('img'); i.loading = 'eager'; a.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode(); const f = a.getBoundingClientRect(), r = i.getBoundingClientRect(), k = r.width / 1600, near = (x, y) => Math.abs(x - y) <= 1;
        return { n: all.length, open: a.hasAttribute('href'), spot: near(r.left + 580 * k, f.left) && near(r.top + 513 * k, f.top) && near(560 * k, f.width) && near(626 * k, f.height), whole: near(r.width, f.width) && near(r.height, f.height), signs: [[976, 539], [763, 1120]].every(([x, y]) => { const X = r.left + x * k, Y = r.top + y * k; return X > f.left && X < f.right && Y > f.top && Y < f.bottom; }), over: document.documentElement.scrollWidth - innerWidth }; });
      ok(`pictures ${w} ${L || '/en'}: the plan check shows ${part ? 'its spot, both triangles in it' : 'the whole capture'}`, v.n === 1 && v.open && v.signs && v.over <= 0 && (part ? v.spot && !v.whole : v.whole), JSON.stringify(v)); }
    await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    // turned on its side and back, and reached by a link instead of a load (the page swap)
    await p.goto(B + L + '/work/the-sheet/?still=1', { waitUntil: 'networkidle0' });
    const where = () => p.evaluate(() => [...document.querySelectorAll('.post a.zoom')].map((a) => { const i = a.querySelector('img').getBoundingClientRect(), t = a.closest('.figbox').querySelector('.target')?.getBoundingClientRect(), g = a.closest('.figbox').querySelector('.mnote svg.pen path')?.getAttribute('d'); return [Math.round(i.height), t ? Math.round(t.left - i.left) : null, g || null]; }));
    await read(p); const one = await where(); await p.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await sleep(500); const side = await read(p); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await sleep(500); const back = await where();
    ok(`pictures ${L || '/en'}: whole on its side too, and upright again each picture and arrow is where it was`, full(side) && JSON.stringify(back) === JSON.stringify(one), JSON.stringify([one, side, back]));
    await p.goto(B + L + '/work/', { waitUntil: 'networkidle0' }); await p.evaluate(() => { window.__same = 1; document.querySelector('.rows a[href$="/work/the-sheet/"]').click(); }); await sleep(1500); await read(p); await sleep(900); const c = await read(p);
    ok(`pictures ${L || '/en'}: the same after an in-site page change`, await p.evaluate(() => window.__same === 1) && full(c) && c.every((x) => x.arrow), JSON.stringify(c));
    await p.close();
    // two whole screens, before and after (2026-12-28): the same size, side by side or one over the other, at most their own pixels, and each opens
    for (const [w, h, mobile] of [[1440, 900], [1024, 768], [820, 1180], [390, 844, true], [320, 640, true]]) for (const [path, n] of [['/work/redesign-skill/', 2], ['/work/palette/', 2]]) { p = await mk({ w, h, mobile: !!mobile }); await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' });
      const v = await p.evaluate(async () => { const o = []; for (const f of document.querySelectorAll('.post figure.ba.wide')) { f.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = []; for (const i of f.querySelectorAll('a.zoom img')) { i.loading = 'eager'; await i.decode(); const b = i.getBoundingClientRect(), q = new Image(); q.src = i.currentSrc; await q.decode(); r.push({ w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), left: Math.round(b.left), over: b.width / q.naturalWidth, whole: Math.abs(b.width / b.height - q.naturalWidth / q.naturalHeight) < .02, name: i.closest('div').querySelector('.ba-l, p')?.textContent || i.closest('figure > div').querySelector('.ba-l').textContent }); } o.push(r); } return { o, sw: document.documentElement.scrollWidth - innerWidth }; });
      ok(`pictures ${w} ${L || '/en'} ${path}: ${n} before-and-after pairs of whole screens, one size, ${mobile ? 'one over the other' : 'side by side'}, never past their own pixels, whole`, v.o.length === n && v.sw <= 0 && v.o.every(([a, b]) => a.w === b.w && a.h === b.h && a.over <= 1 && b.over <= 1 && a.whole && b.whole && a.name && b.name && (mobile ? a.left === b.left && b.top > a.top + 100 : a.top === b.top && b.left > a.left + 100)), JSON.stringify(v)); await p.close(); }
  }
};

export default async () => {
  await sharpness();
  await whole();
};
