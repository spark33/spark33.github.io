import { B, sleep, ok, mk } from '../helpers.mjs';

// The color essay's pictures (2026-12-27): sharp on a 2x screen, small on a phone (230KB, 275KB since 2026-12-28 for the Personalize pair, 310KB for the Studio one, 350KB for the film's picture), and no picture drawn past its own pixels
const sharpness = async () => {
  for (const L of ['', '/ko']) for (const [w, h, mobile, dpr] of [[1440, 900, false, 1], [1440, 900, false, 2], [820, 1180, true, 2], [390, 844, true, 3], [390, 844, true, 2]]) {
    const p = await mk({ w, h, mobile }); await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: dpr }); await p.goto(B + L + '/writing/palette/?still=1', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { const o = []; for (const i of document.querySelectorAll('.post img')) { i.loading = 'eager'; i.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode(); const f = new Image(); f.src = i.currentSrc; await f.decode(); const b = i.getBoundingClientRect();
        o.push({ f: new URL(i.currentSrc).pathname.split('/').at(-1), w: Math.round(b.width), nat: f.naturalWidth, top: Math.round(b.top + scrollY), left: Math.round(b.left), kb: Math.round((await (await fetch(i.currentSrc)).blob()).size / 1024) }); } return o; });
    const big = m.filter((x) => /^(baze-co|mindlogic|factchat-2026)/.test(x.f)), modal = m.filter((x) => /^modal/.test(x.f)), btn = m.filter((x) => /^factchat-buttons/.test(x.f));
    ok(`pictures ${w}@${dpr} ${L || '/en'}: three pages with enough pixels for the screen${mobile && w < 768 ? ', from the small files' : ''}`, big.length === 3 && big.every((x) => x.nat >= Math.min(x.w * dpr, 2624) - 1 && (w > 767 || /-1200\.webp$/.test(x.f))) && btn.length === 2 && btn.every((x) => x.nat === 952), JSON.stringify(big.concat(btn)));
    ok(`pictures ${w}@${dpr} ${L || '/en'}: the two dialogs side by side, at most their own size`, modal.length === 2 && modal.every((x) => x.w <= 368) && modal[0].top === modal[1].top && modal[1].left > modal[0].left + modal[0].w, JSON.stringify(modal));
    if (w < 768) ok(`pictures ${w}@${dpr} ${L || '/en'}: all of them come to less than 350KB`, m.reduce((n, x) => n + x.kb, 0) < 350, m.map((x) => x.f + ' ' + x.kb).join());
    if (w < 768) { const v = await p.evaluate(async () => { document.querySelector('.pbody > .lead a.zoom').click(); const i = document.querySelector('.viewer img'), o = [/-1200\.webp/.test(i.style.background)]; await i.decode(); o.push(/baze-co(-en)?\.webp$/.test(i.currentSrc), i.naturalWidth === 2880); return o; }); ok(`pictures ${w}@${dpr} ${L || '/en'}: the viewer opens the big file, with the small one in its place until it's there`, v.every(Boolean), v.join()); }
    await p.close();
  }
};

// Phone cuts (2026-12-25): on a phone a wide capture in a piece shows a readable part of itself; the viewer opens the whole of it.
// The board is a 2x capture, so .4 of its pixels is .8 of the size its words had on the screen
const phoneCuts = async () => {
  for (const L of ['', '/ko']) {
    const read = (p) => p.evaluate(async () => { const o = [];
      for (const a of document.querySelectorAll('.post a.zoom')) { const s = a.querySelector('source[data-crop]'), i = a.querySelector('img'); if (!s) continue; i.loading = 'eager'; i.scrollIntoView({ block: 'center', behavior: 'instant' }); await i.decode();
        const [w, h] = [+s.getAttribute('width'), +s.getAttribute('height')], [x, y, cw, ch] = s.dataset.crop.split(' ').map(Number), r = i.getBoundingClientRect(), cut = new Image(), all = new Image(); cut.src = s.srcset; all.src = a.href; await Promise.all([cut.decode(), all.decode()]);
        // the same pixels: the cut against its place in the capture, both drawn small enough to forgive the compression
        const px = (im, ...from) => { const c = document.createElement('canvas'); c.width = w >> 1; c.height = h >> 1; const g = c.getContext('2d'); g.drawImage(im, ...from, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data; };
        const A = px(cut, 0, 0, w, h), C = px(all, x * all.naturalWidth, y * all.naturalHeight, w, h); let d = 0; for (let k = 0; k < A.length; k++) d += Math.abs(A[k] - C[k]);
        const t = a.closest('.figbox').querySelector('.target'), tr = t?.getBoundingClientRect(), ar = a.closest('.figbox').querySelector('.mnote svg.pen path')?.getBoundingClientRect(); // the arrow's line, without its head
        o.push({ src: new URL(i.currentSrc).pathname.split('/').at(-1), size: cut.naturalWidth === w && cut.naturalHeight === h && Math.abs(cw * all.naturalWidth - w) < .1 && Math.abs(ch * all.naturalHeight - h) < .1, shape: Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) < .02, scale: +(r.width / w).toFixed(2), diff: +(d / A.length).toFixed(2), target: !t || (tr.left >= r.left && tr.right <= r.right && tr.top >= r.top && tr.bottom <= r.bottom), arrow: t ? !!ar && ar.left >= r.left - 2 && ar.right <= r.right + 2 : !ar, reach: ar ? Math.round(ar.width) : null }); }
      return o; });
    let p = await mk({ w: 390, h: 844, mobile: true }); await p.goto(B + L + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' }); let c = await read(p);
    ok(`cuts 390 ${L || '/en'}: four captures show their phone cut, the same pixels, big enough to read, with the note's target in it`, c.length === 4 && c.every((x) => /-phone\.webp$/.test(x.src) && x.size && x.shape && x.scale >= (/^board/.test(x.src) ? .4 : .6) && x.diff < 3 && x.target && x.arrow && (x.reach === null || x.reach >= 32)), JSON.stringify(c));
    for (let k = 0; k < c.length; k++) { const v = await p.evaluate(async (k) => { const a = [...document.querySelectorAll('.post a.zoom')].filter((x) => x.querySelector('source[data-crop]'))[k]; a.click(); const i = document.querySelector('.viewer img'); await i.decode(); const f = a.querySelector('img').getBoundingClientRect(), [x, , cw] = a.querySelector('source').dataset.crop.split(' ').map(Number), v = i.getBoundingClientRect();
      const o = [new URL(i.src).pathname === a.getAttribute('href'), i.naturalWidth === +i.getAttribute('width'), !/-phone/.test(i.src), Math.abs(v.width * cw - f.width) <= 1, Math.abs(v.left + x * v.width - f.left) <= 1]; document.querySelector('.vclose').click(); return o; }, k); ok(`cuts 390 ${L || '/en'}: picture ${k + 1} opens whole, the cut's part of it at the same size and place`, v.every(Boolean), v.join()); }
    // turned on its side and back, and reached by a link instead of a load (the page swap)
    const where = () => p.evaluate(() => [...document.querySelectorAll('.post a.zoom')].filter((a) => a.querySelector('source[data-crop]:not([media=all])')).map((a) => { const i = a.querySelector('img').getBoundingClientRect(), t = a.closest('.figbox').querySelector('.target')?.getBoundingClientRect(), g = a.closest('.figbox').querySelector('.mnote svg.pen path')?.getAttribute('d'); return [/-phone/.test(a.querySelector('img').currentSrc), Math.round(i.height), t ? Math.round(t.left - i.left) : null, g || null]; }));
    const one = await where(); await p.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await sleep(500); const side = await where(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); await sleep(500); const back = await where();
    ok(`cuts ${L || '/en'}: turned on its side the whole capture is back, and upright again the cut and its arrow are where they were`, one.every((x) => x[0]) && side.every((x) => !x[0]) && JSON.stringify(back) === JSON.stringify(one), JSON.stringify([one, side, back]));
    await p.goto(B + L + '/writing/', { waitUntil: 'networkidle0' }); await p.evaluate(() => { window.__same = 1; document.querySelector('.rows a[href$="/writing/the-sheet/"]').click(); }); await sleep(1500); c = await read(p); await sleep(900); c = await read(p);
    ok(`cuts ${L || '/en'}: the same after an in-site page change`, await p.evaluate(() => window.__same === 1) && c.length === 4 && c.every((x) => /-phone\.webp$/.test(x.src) && x.shape && x.target && x.arrow), JSON.stringify(c));
    await p.close();
    for (const w of [600, 768]) { p = await mk({ w, h: 1024 }); await p.goto(B + L + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' }); c = await read(p);
      ok(`cuts ${w} ${L || '/en'}: anything wider than a phone keeps the whole capture`, c.length === 4 && c.every((x) => !/-phone\.webp$/.test(x.src) && x.shape && x.target), JSON.stringify(c)); await p.close(); }
    // two whole screens, before and after (2026-12-28): the same size, side by side or one over the other, at most their own pixels, and each opens
    for (const [w, h, mobile] of [[1440, 900], [1024, 768], [820, 1180], [390, 844, true], [320, 640, true]]) for (const [path, n] of [['/writing/redesign-skill/', 2], ['/writing/palette/', 2]]) { p = await mk({ w, h, mobile: !!mobile }); await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' });
      const v = await p.evaluate(async () => { const o = []; for (const f of document.querySelectorAll('.post figure.ba.wide')) { f.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = []; for (const i of f.querySelectorAll('a.zoom img')) { i.loading = 'eager'; await i.decode(); const b = i.getBoundingClientRect(), q = new Image(); q.src = i.currentSrc; await q.decode(); r.push({ w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), left: Math.round(b.left), over: b.width / q.naturalWidth, cut: /-phone\.webp$/.test(i.currentSrc), name: i.closest('div').querySelector('.ba-l, p')?.textContent || i.closest('figure > div').querySelector('.ba-l').textContent }); } o.push(r); } return { o, sw: document.documentElement.scrollWidth - innerWidth }; });
      ok(`cuts ${w} ${L || '/en'} ${path}: ${n} before-and-after pairs of whole screens, one size, ${mobile ? 'one over the other' : 'side by side'}, never past their own pixels${mobile ? ', cut to a part you can read, except Personalize’s banner' : ''}`, v.o.length === n && v.sw <= 0 && v.o.every(([a, b], k) => a.w === b.w && a.h === b.h && a.over <= 1 && b.over <= 1 && a.cut === (!!mobile && (path !== '/writing/palette/' || k === 1)) && b.cut === a.cut && a.name && b.name && (mobile ? a.left === b.left && b.top > a.top + 100 : a.top === b.top && b.left > a.left + 100)), JSON.stringify(v)); await p.close(); }
  }
};

export default async () => {
  await sharpness();
  await phoneCuts();
};
