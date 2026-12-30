import { B, sleep, ok, mk } from '../helpers.mjs';

// The picture grows out of its figure and goes back into it; the title you click travels to the top of the piece and back;
// reduced motion and ?still=1 show neither. And the small things fixed with them (2026-12-24): repeats, line breaks, corners
export default async () => {
  const near = (a, b, t = 1.5) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  // the copy that moves (.vfly), paused and read at its first, middle and last frame
  const frames = () => { const f = document.querySelector('.vfly'); if (!f) return null; const im = f.querySelector('img'), as = document.getAnimations().filter((x) => f.contains(x.effect.target)), d = as[0].effect.getTiming().duration;
    const at = (t) => { as.forEach((x) => { x.pause(); x.currentTime = t; }); const r = im.getBoundingClientRect(), c = getComputedStyle(im).clipPath.match(/inset\(([^r)]*)/)?.[1].trim().split(/\s+/).map(parseFloat) || [0]; const [T, R = T, B = T, L = R] = c;
      return { box: [r.left + r.width * L / 100, r.top + r.height * T / 100, r.width * (1 - (L + R) / 100), r.height * (1 - (T + B) / 100)], dark: +getComputedStyle(f.querySelector('.vdark')).opacity }; };
    const o = { d, n: document.querySelectorAll('.vfly').length, inDialog: !!f.closest('dialog'), a: at(0), m: at(d / 2), b: at(d) }; as.forEach((x) => x.finish()); return o; };
  const rect = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const path of ['/', '/ko/', '/work/baze/', '/work/the-sheet/']) {
    const p = await mk({ w, h, mobile }), sel = 'main a.zoom', tag = `travel ${w} ${path}`;
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(400);
    const thumb = await p.evaluate(rect, sel + ' img');
    const up = await p.evaluate(`(() => { document.querySelector('${sel}').click(); const o = (${frames})(); return { ...o, open: document.querySelector('dialog.viewer').open }; })()`); await sleep(150);
    const full = await p.evaluate(() => { const r = document.querySelector('.viewer .vscroll img').getBoundingClientRect(), s = document.querySelector('.vscroll').getBoundingClientRect(), l = Math.max(r.left, s.left), t = Math.max(r.top, s.top); return [l, t, Math.min(r.right, s.right) - l, Math.min(r.bottom, s.bottom) - t]; }); // the part its pane shows
    ok(`${tag}: the picture grows from exactly where the figure shows it to its place in the viewer, in 250ms`, up.open && up.d === 250 && up.n === 1 && up.inDialog && near(up.a.box, thumb) && near(up.b.box, full) && !near(up.m.box, up.a.box, .5) && up.a.dark === 0 && up.b.dark === 1, JSON.stringify([thumb, up, full]));
    ok(`${tag}: landed, the copy is gone and the viewer shows the whole capture`, await p.evaluate(() => { const i = document.querySelector('.viewer img'); return !document.querySelector('.vfly') && !document.querySelector('.viewer.flying') && getComputedStyle(i).opacity === '1' && i.naturalWidth === +i.getAttribute('width'); }));
    const down = await p.evaluate(`(() => { document.querySelector('.vclose').click(); const live = { open: document.querySelector('dialog.viewer').open, lock: document.documentElement.classList.contains('viewing') }; return { ...(${frames})(), ...live }; })()`); await sleep(150);
    ok(`${tag}: closing lets go of the page at once, and the picture goes back into its figure in 200ms`, !down.open && !down.lock && down.d === 200 && !down.inDialog && near(down.a.box, full) && near(down.b.box, thumb) && down.b.dark === 0 && await p.evaluate(() => !document.querySelector('.vfly')), JSON.stringify([down, thumb]));
    if (path === '/') { // halfway: Esc turns it around from where it is, and a click on the way back turns it around again
      const turn = await p.evaluate(async (s) => { const im = () => { const r = document.querySelector('.vfly img').getBoundingClientRect(); return [r.left, r.top, r.width]; }, hold = (t) => document.getAnimations().filter((x) => x.effect.target.closest('.vfly')).forEach((x) => { x.pause(); x.currentTime = t; });
        document.querySelector(s).click(); hold(60); const w1 = im(); document.querySelector('.vclose').click(); hold(0); const w2 = im(); hold(60); const w3 = im(); document.querySelector(s).click(); hold(0); const w4 = im();
        document.getAnimations().filter((x) => x.effect.target.closest('.vfly')).forEach((x) => x.finish()); await new Promise((r) => setTimeout(r, 100));
        const o = { w: [w1, w2, w3, w4].map((x) => x.map(Math.round)), open: document.querySelector('dialog.viewer').open, left: document.querySelectorAll('.vfly').length }; document.querySelector('.vclose').click(); return o; }, sel);
      ok(`${tag}: interrupted, it turns around from where it is`, near(turn.w[0], turn.w[1]) && near(turn.w[2], turn.w[3]) && !near(turn.w[1], turn.w[2]) && turn.open && turn.left === 0, JSON.stringify(turn));
      await sleep(400); await p.click(sel); await sleep(60); await p.keyboard.press('Escape'); await sleep(500);
      ok(`${tag}: Esc halfway closes it and hands focus back`, await p.evaluate((s) => !document.querySelector('dialog.viewer').open && !document.querySelector('.vfly') && !document.documentElement.classList.contains('viewing') && document.activeElement === document.querySelector(s), sel));
      // Android's back gesture reaches the page as `cancel`, then the dialog closes
      const bk = await p.evaluate((s) => { document.querySelector(s).click(); const d = document.querySelector('dialog.viewer'); d.dispatchEvent(new Event('cancel', { cancelable: true })); d.close(); return { open: d.open, back: document.querySelector('.vfly')?.parentElement === document.body }; }, sel); await sleep(400);
      ok(`${tag}: the back gesture sends the picture home too`, !bk.open && bk.back && await p.evaluate(() => !document.querySelector('.vfly')), JSON.stringify(bk));
      // leaving while it moves
      await p.evaluate((s) => { document.querySelector(s).click(); document.getAnimations().filter((x) => x.effect.target?.closest?.('.vfly')).forEach((x) => x.pause()); document.querySelector('.snav .links a[href$="/about/"]').click(); }, sel); await sleep(1200);
      ok(`${tag}: leaving halfway leaves nothing behind`, await p.evaluate(() => /about/.test(location.pathname) && !document.querySelector('.vfly, dialog.viewer') && !document.documentElement.classList.contains('viewing')));
    }
    await p.close();
  }
  // bigger than the window (2026-12-27): it opens at the capture's own width on the spot you clicked, in a pane between Close and the caption, and a
  // mouse, a finger or the arrow keys move it
  for (const [w, h, touch] of [[1440, 900], [820, 1180, true], [844, 390, true]]) for (const path of ['/work/palette/', '/ko/work/the-sheet/']) {
    const p = await mk({ w, h, mobile: !!touch }), sel = '.pbody > .lead a.zoom', tag = `pan ${w} ${path}`; await p.goto(B + path + '?still=1', { waitUntil: 'networkidle0' });
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(300);
    const at = await p.evaluate((s) => { const r = document.querySelector(s + ' img').getBoundingClientRect(); return { x: Math.round(r.left + r.width * .6), y: Math.round(Math.max(r.top, 60) + Math.min(r.height, innerHeight - 90) * .55), l: r.left, t: r.top, w: r.width, h: r.height }; }, sel);
    if (touch) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); await sleep(500);
    const read = () => p.evaluate(() => { const v = document.querySelector('.viewer'), s = v.querySelector('.vscroll'), i = v.querySelector('img'), r = i.getBoundingClientRect(), b = s.getBoundingClientRect(), c = v.querySelector('.vclose').getBoundingClientRect(), k = v.querySelector('.vcap').getBoundingClientRect(); return { open: v.open, w: Math.round(r.width), nat: +i.getAttribute('width'), l: r.left, t: r.top, h: r.height, x: s.scrollLeft, y: s.scrollTop, mx: s.scrollWidth - s.clientWidth, my: s.scrollHeight - s.clientHeight, pane: [b.top, b.height], close: c.bottom, cap: k.top, side: v.scrollWidth - v.clientWidth, hint: (() => { const q = v.querySelector('.vhint'), z = q.getBoundingClientRect(); return z.width ? [q.textContent.length > 8, Math.round(z.bottom - b.top), Math.round(v.querySelector('.vclose').getBoundingClientRect().left - z.right)] : null; })(), cur: getComputedStyle(i).cursor }; });
    let v = await read(); const under = [(at.x - at.l) / at.w * v.w + v.l - at.x, (at.y - at.t) / at.h * v.h + v.t - at.y], edge = (n, m) => n <= 1 || n >= m - 1;
    ok(`${tag}: opens at the capture's own width (a 2x one at 1.5 windows at most), on the spot you pressed`, v.open && Math.abs(v.w - Math.min(v.nat, Math.max(1.5 * w, 1600))) <= 1 && v.mx > 0 && (Math.abs(under[0]) <= 1.5 || edge(v.x, v.mx)) && (Math.abs(under[1]) <= 1.5 || edge(v.y, v.my)), JSON.stringify([v, under]));
    ok(`${tag}: Close sits over the pane and the caption under it, never on the picture`, v.close <= v.pane[0] + 1 && v.cap >= v.pane[0] + v.pane[1] && v.side <= 0 && v.pane[1] >= Math.min(v.h, .59 * h), JSON.stringify(v));
    ok(`${tag}: it says there's more to see, over the pane and clear of Close`, !!v.hint && v.hint[0] && v.hint[1] <= 1 && v.hint[2] >= 8, JSON.stringify(v.hint));
    // the arrow keys, from Close
    await p.evaluate(() => document.querySelector('.vscroll').scrollTo(0, 0)); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await sleep(200); v = await read();
    ok(`${tag}: the arrow keys move it`, v.open && v.x === Math.min(80, v.mx) && v.y === Math.min(80, v.my), JSON.stringify(v));
    if (!touch) { // a mouse drags it, and letting go doesn't close it
      await p.evaluate(() => document.querySelector('.vscroll').scrollTo(100, 0)); await p.mouse.move(700, 400); await p.mouse.down(); await p.mouse.move(640, 380, { steps: 4 }); const held = (await read()).cur; await p.mouse.up(); await sleep(150); v = await read();
      ok(`${tag}: a mouse drags it, with a hand for a cursor, and it stays open`, v.open && v.x === Math.min(160, v.mx) && v.y === Math.min(20, v.my) && v.cur === 'grab' && held === 'grabbing', JSON.stringify([held, v]));
      await p.mouse.move(500, 300); await sleep(80); ok(`${tag}: let go, it stays where it is`, (await read()).x === v.x);
      await p.keyboard.press('Escape'); await p.keyboard.press('Enter'); await sleep(300); v = await read(); ok(`${tag}: opened from the keyboard it starts at its top left`, v.open && v.x === 0 && v.y === 0, JSON.stringify(v)); }
    await p.close();
  }
  // a second picture on a slow line: its own small copy waits in its place, never the last picture; and a drag let go off the picture ends there
  { const p = await mk({ w: 390, h: 844, mobile: true }); await p.goto(B + '/work/palette/?still=1', { waitUntil: 'networkidle0' }); await p.setRequestInterception(true); const held = [];
    p.on('request', (r) => { if (/factchat-2026\.webp/.test(r.url())) held.push(r); else r.continue(); });
    const r = await p.evaluate(async () => { const z = [...document.querySelectorAll('.post a.zoom')], im = () => document.querySelector('.viewer img'); z[0].click(); await im().decode(); const one = im().naturalWidth; document.querySelector('.vclose').click();
      const two = z.find((a) => /factchat-2026/.test(a.href)), i = two.querySelector('img'); i.loading = 'eager'; await i.decode(); two.click(); await new Promise((r) => setTimeout(r, 300)); return { one, nat: im().naturalWidth, back: im().style.background, w: Math.round(im().getBoundingClientRect().width), n: document.querySelectorAll('.viewer img').length }; });
    ok('viewer: a second picture that is slow to load waits as its own small copy, not as the last picture', r.one === 2880 && held.length === 1 && r.nat === 0 && /factchat-2026-1200\.webp/.test(r.back) && r.w === 780 && r.n === 1, JSON.stringify(r)); held.forEach((x) => x.continue()); await p.close(); }
  { const p = await mk(); await p.goto(B + '/work/palette/?still=1', { waitUntil: 'networkidle0' }); await p.click('.pbody > .lead a.zoom'); await sleep(300); await p.evaluate(() => document.querySelector('.vscroll').scrollTo(200, 100));
    await p.mouse.move(700, 300); await p.mouse.down(); await p.mouse.move(660, 20, { steps: 4 }); await p.mouse.up(); await sleep(100); const at = () => p.evaluate(() => [document.querySelector('.viewer').open, document.querySelector('.vscroll').scrollLeft, !!document.querySelector('.viewer .held')]); const a = await at(); await p.mouse.move(500, 400); await sleep(100); const b = await at();
    ok('viewer: a drag let go outside the picture ends there and leaves it open', a[0] && a[1] === 240 && !a[2] && JSON.stringify(a) === JSON.stringify(b), JSON.stringify([a, b])); await p.close(); }
  // a figure that already shows the capture about as big as the viewer would has no link; it comes back when the figure gets smaller
  { const p = await mk(); await p.goto(B + '/work/data-model/?still=1', { waitUntil: 'networkidle0' });
    const q = () => p.evaluate(() => { const a = document.querySelector('.pbody > .lead a.zoom'), i = a.querySelector('img'), r = i.getBoundingClientRect(); a.querySelector('img').click(); const open = !!document.querySelector('dialog.viewer')?.open; if (open) document.querySelector('.vclose').click(); return { href: a.getAttribute('href'), pop: a.getAttribute('aria-haspopup'), cur: getComputedStyle(a).cursor, said: getComputedStyle(a.querySelector('.sr-only')).display !== 'none', tab: (a.focus({ preventScroll: true }), document.activeElement === a), open, gain: +i.getAttribute('width') / r.width }; });
    const wide = await q(); await p.setViewport({ width: 1024, height: 768 }); await sleep(400); const small = await q(); await p.evaluate(() => document.querySelector('.pbody > .lead a.zoom').click()); await p.setViewport({ width: 1440, height: 900 }); await sleep(400);
    const kept = await p.evaluate(() => { document.querySelector('.vclose').click(); return document.querySelector('dialog.viewer').open === false; }); await sleep(200); const back = await q();
    ok('viewer: no zoom where the figure already shows about all there is, and it is offered again in a smaller window', wide.gain < 1.2 && !wide.href && !wide.pop && wide.cur !== 'zoom-in' && !wide.said && !wide.tab && !wide.open && /wrapped\.webp$/.test(small.href) && small.pop === 'dialog' && small.cur === 'zoom-in' && small.said && small.tab && small.open && kept && JSON.stringify(back) === JSON.stringify(wide), JSON.stringify([wide, small, back])); await p.close(); }
  for (const [q, reduced] of [['', true], ['?still=1', false]]) {
    const p = await mk({ reduced }); await p.goto(B + '/' + q, { waitUntil: 'networkidle0' }); await sleep(300);
    const r = await p.evaluate(() => { const o = []; document.querySelector('main a.zoom').click(); const d = document.querySelector('dialog.viewer'); o.push(d.open, !document.querySelector('.vfly'), getComputedStyle(d.querySelector('img')).opacity === '1'); document.querySelector('.vclose').click(); o.push(!d.open, !document.querySelector('.vfly')); return o; });
    ok(`travel ${q || 'reduced motion'}: the viewer opens and closes at once, with nothing moving`, r.every(Boolean), r.join());
    await p.close();
  }
  // the title: which elements carry a transition name in the page you leave and the one you reach
  const watch = () => { window.__t = []; window.__old = ''; const names = () => [...document.querySelectorAll('*')].filter((e) => e.style?.viewTransitionName).map((e) => `${e.className.split(' ').at(-1)}:${e.textContent}`);
    document.addEventListener('astro:before-swap', (e) => { window.__t.push(names()); e.viewTransition?.ready?.then(() => { window.__old = getComputedStyle(document.documentElement, '::view-transition-old(piece-title)').display; }, () => {}); }); document.addEventListener('astro:after-swap', () => { window.__t.push(names()); window.__y = document.querySelector('.tt[style*="piece-title"]')?.getBoundingClientRect().top; }); };
  for (const mobile of [false, true]) for (const path of ['/', '/ko/', '/work/', '/ko/work/', '/work/baze/', '/ko/work/baze/']) for (const reduced of [false, true]) {
    const p = await mk(mobile ? { w: 390, h: 844, mobile, reduced } : { reduced }), tag = `title ${mobile ? 390 : 1440} ${path}${reduced ? ' reduced motion' : ''}`;
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(watch);
    const home = !/work/.test(path), a = (await p.$$(home ? '.story .links a' : '.rows > li a'))[2], t = await a.evaluate((e) => e.closest('[data-s]').querySelector('.tt').textContent); await a.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
    const was = await a.evaluate((e) => e.closest('[data-s]').querySelector('.tt').getBoundingClientRect().top); // where the title stood when you left (its top may be over the window's edge)
    await a.click(); await sleep(1200); const go = await p.evaluate(() => window.__t.splice(0)), old = await p.evaluate(() => window.__old);
    await p.goBack(); await sleep(1200); const back = await p.evaluate(() => ({ t: window.__t.splice(0), y: window.__y }));
    if (reduced) ok(`${tag}: no title moves`, [...go, ...back.t].every((x) => x.length === 0), JSON.stringify([go, back]));
    else { ok(`${tag}: only the clicked piece's title travels to the piece's h1, as one title and not two crossing`, JSON.stringify(go) === JSON.stringify([['tt:' + t], ['ptitle:' + t]]) && old === 'none', JSON.stringify([go, old]));
      ok(`${tag}: and back to its row, where you left it`, JSON.stringify(back.t) === JSON.stringify([['ptitle:' + t], ['tt:' + t]]) && Math.abs(back.y - was) <= 2, JSON.stringify({ was, ...back }));
      await p.evaluate(() => document.querySelector('.snav .links a[href$="/about/"]').click()); await sleep(1000);
      ok(`${tag}: no title moves on the way to another page`, JSON.stringify(await p.evaluate(() => window.__t)) === '[[],[]]'); }
    await p.close();
  }
  // last lines, corners, repeats
  const lines = (s) => [...document.querySelectorAll(s)].map((e) => { const g = document.createRange(); g.selectNodeContents(e); const rows = []; for (const r of g.getClientRects()) { if (!r.width) continue; const l = rows.find((x) => Math.abs(x.y - (r.top + r.bottom) / 2) < 8); if (l) { l.l = Math.min(l.l, r.left); l.r = Math.max(l.r, r.right); } else rows.push({ y: (r.top + r.bottom) / 2, l: r.left, r: r.right }); } const ws = rows.sort((a, b) => a.y - b.y).map((x) => x.r - x.l); return { t: e.textContent.trim().slice(0, 40), n: ws.length, last: +(ws.at(-1) / Math.max(...ws)).toFixed(2) }; });
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h, mobile }), tag = `${w} ${L || 'en'}`;
    await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(300);
    const wr = await p.evaluate(`(${lines})('.cv .what, .story .tt, .strip span')`);
    ok(`lines ${tag}: no last line under a quarter of the longest in the places, the titles and the About lead`, wr.length >= 9 && wr.every((x) => x.n === 1 || x.last >= .25), JSON.stringify(wr.filter((x) => x.n > 1)));
    ok(`lines ${tag}: years and hyphenated words stay in one piece`, await p.evaluate(() => { const l = [...document.querySelectorAll('main .nowrap')]; return l.length >= 3 && l.every((e) => e.getClientRects().length === 1 && e.getBoundingClientRect().right <= innerWidth); }));
    const tx = await p.evaluate(() => ({ n: (document.querySelector('main').innerText.match(/750,000|75만/g) || []).length, cap: [...document.querySelectorAll('.under-strip a')].map((a) => a.getAttribute('href')) }));
    ok(`repeats ${tag}: 750,000 is said once on the home at most`, tx.n <= 1, JSON.stringify(tx));
    ok(`home ${tag}: the line under the strip links to the case study first, then the product`, tx.cap.length === 2 && tx.cap[0] === L + '/work/baze/' && /baze\.co/.test(tx.cap[1]), tx.cap.join());
    await p.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    const ab = await p.evaluate(() => { const o = (id, s) => document.querySelector(`#${id} ${s}`).getBoundingClientRect().top - document.querySelector(`#${id} h2`).getBoundingClientRect().top; return [o('from', '.col-body p'), o('places', '.cv')].map(Math.round); });
    ok(`about ${tag}: the places start level with their heading, like the blocks beside them`, Math.abs(ab[0] - ab[1]) <= 2, ab.join());
    await p.goto(B + L + '/work/baze/', { waitUntil: 'networkidle0' });
    const cs = await p.evaluate(() => { const d = document.querySelector('.page-head .dek'), s = d.querySelector('.sr-only'); return { sr: s?.textContent || '', seen: [...d.childNodes].filter((n) => n !== s).map((n) => n.textContent).join(''), struck: document.querySelector('.rename').textContent }; });
    ok(`case ${tag}: the old name shows once, struck; a screen reader still gets it in words`, /FactChat|팩트챗/.test(cs.sr) && !/FactChat|팩트챗/.test(cs.seen) && /FactChat|팩트챗/.test(cs.struck), JSON.stringify(cs));
    await p.goto(B + L + '/work/the-sheet/', { waitUntil: 'networkidle0' });
    const cr = await p.evaluate(() => [...document.querySelectorAll('.prose figure video, .prose a.zoom img')].map((e) => e.tagName + getComputedStyle(e).borderTopLeftRadius));
    ok(`corners ${tag}: a recording has a picture's corners`, cr.some((x) => /^VIDEO/.test(x)) && cr.every((x) => /12px/.test(x)), cr.join());
    await p.close();
  }
  // one rule for the whole page (site.css 3): no last line of one word in the row descriptions, the line after a piece, the credit
  // or the glance card, from a small phone to a laptop. Headings of two words or more stay on one line on a tablet
  const lastWord = (sel) => [...document.querySelectorAll(sel)].map((e) => { const k = document.createTreeWalker(e, 4), W = []; while (k.nextNode()) for (const m of k.currentNode.data.matchAll(/\S+/g)) { const g = document.createRange(); g.setStart(k.currentNode, m.index); g.setEnd(k.currentNode, m.index + m[0].length); const b = [...g.getClientRects()].at(-1); if (b) W.push([m[0], b.bottom]); }
    const y = W.at(-1)[1], on = W.filter((x) => Math.abs(x[1] - y) < 8).length; return on === 1 && W.length > 1 ? e.textContent.trim().slice(-40) : ''; }).filter(Boolean);
  for (const [w, mobile] of [[360, true], [390, true], [430, true], [600, true], [768, false], [820, false], [1024, false], [1200, false], [1280, false], [1366, false], [1440, false]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h: 900, mobile }), bad = []; let n = 0;
    for (const [path, sel] of [['/', '.story .dek, .story .told > p:not(.links)'], ['/work/', '.rows .de'], ['/work/redesign-skill/', '.rows .de, .glance dd, .pend p:first-child, .prose > p:has(> .endmark)'], ['/work/sola/', '.pend p:first-child, .glance dd, .prose > p:has(> .endmark)'], ['/about/', '.about-page .lead > p, #from p']]) {
      await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      n += await p.evaluate((q) => document.querySelectorAll(q).length, sel); bad.push(...(await p.evaluate(`(${lastWord})(${JSON.stringify(sel)})`)).map((x) => path + ' ' + x)); }
    ok(`line ends ${w} ${L || '/en'}: nothing ends on a line of one word`, n >= 25 && !bad.length, bad.join(' | ') || `${n} blocks`);
    if (w >= 768 && w < 1200) for (const path of ['/about/', '/work/baze/']) { await p.goto(B + L + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      const h = await p.evaluate(() => [...document.querySelectorAll('.essay-block > .col-head')].map((e) => { const b = e.nextElementSibling.getBoundingClientRect(), a = e.getBoundingClientRect(); return { t: e.textContent, n: Math.round(a.height / parseFloat(getComputedStyle(e).lineHeight)), gap: Math.round(b.top - a.bottom), in: Math.round(b.left - a.left) }; }));
      ok(`line ends ${w} ${L || '/en'}${path}: section headings sit over their text, on one line`, h.length >= 2 && h.every((x) => x.n === 1 && x.gap >= 16 && x.gap <= 32 && x.in > 100), JSON.stringify(h)); }
    await p.close();
  }
};
