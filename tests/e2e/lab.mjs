import { B, OUT, sleep, ok, setPhase, mk, audit } from '../helpers.mjs';

// /lab/hero/ (2026-12-06): the wall and the filmstrip, switched in place. The filmstrip: one flat screen as wide as
// the text column with the next one peeking in at the window's right edge; the clip in front plays at 1x and the strip
// slides one step (T.move) when it ends; pointing or tabbing in holds it; pause, previous and next work; the caption and
// the count follow the screen; arrow keys move it; phones swipe; reduced motion gets stills only, and the buttons still work.
export default async () => {
  setPhase('lab-hero');
  const st = () => {
    const f = document.querySelector('.filmstrip'), tr = f.querySelector('.ftrack'), lis = [...tr.children], vw = document.documentElement.clientWidth;
    const caps = [...f.querySelectorAll('.fcap>span')], cur = lis.findIndex((li) => { const r = li.getBoundingClientRect(), c = f.getBoundingClientRect(); return Math.abs(r.left - c.left) < 2; });
    const v = f.querySelector('video'), a = document.activeElement;
    return { num: f.querySelector('.fnum').textContent, cap: caps.findIndex((c) => !c.hidden), capN: caps.filter((c) => !c.hidden).length, cur, tx: parseFloat(getComputedStyle(tr).translate) || 0,
      v: v ? { t: +v.currentTime.toFixed(2), paused: v.paused, rate: v.playbackRate, in: lis.indexOf(v.closest('li')) } : null, vids: f.querySelectorAll('video').length,
      anims: tr.getAnimations().map((x) => [x.effect.getTiming().duration, x.effect.getTiming().easing]), focus: a?.closest('.fi') ? lis.indexOf(a.closest('.fi')) : a?.className || a?.tagName,
      tab: lis.map((li) => li.querySelector('a').tabIndex), hidden: lis.slice(0, 5).map((li) => li.getAttribute('aria-hidden') === 'true'), url: location.pathname, vw,
      play: f.querySelector('.fplay').getAttribute('aria-label'), playHidden: f.querySelector('.fplay').hidden };
  };
  // the clip in front, run to its end: skip to its last moment (or, if the seek doesn't take, let it play out at 1x)
  const endClip = (p) => p.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let v = null; for (let k = 0; k < 40 && !(v = document.querySelector('.filmstrip video')); k++) await wait(50);
    if (!v) return false;
    for (let k = 0; k < 40 && !(v.duration > 0); k++) await wait(50);
    try { v.currentTime = Math.max(0, v.duration - .15); } catch (e) {}
    for (let k = 0; k < 140 && !v.ended; k++) await wait(50);
    return v.ended;
  });
  for (const [w, h] of [[1440, 900], [1920, 1080]]) {
    const p = await mk({ w, h });
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' }); await sleep(300);
    const g = await p.evaluate(() => {
      const f = document.querySelector('.filmstrip'), lis = [...f.querySelectorAll('.fi')], c = lis[0].getBoundingClientRect(), n = lis[1].getBoundingClientRect(), col = document.querySelector('.lede').getBoundingClientRect(), hl = document.querySelector('.hero:not([hidden]) .hlead').getBoundingClientRect(), view = f.querySelector('.fview').getBoundingClientRect();
      const exp = Math.min(col.width, Math.min(620, Math.max(440, innerWidth * .34)) * 1.5), bar = f.querySelector('.fbar').getBoundingClientRect();
      return { left: Math.round(c.left - col.left), hlead: Math.round(c.left - hl.left), w: Math.round(c.width), exp: Math.round(exp), bar: Math.round(bar.right - c.right), ratio: +(c.width / c.height).toFixed(2), peek: Math.round(document.documentElement.clientWidth - n.left), viewR: Math.round(view.right - document.documentElement.clientWidth), sw: document.documentElement.scrollWidth - document.documentElement.clientWidth, robots: document.querySelector('meta[name=robots]').content, wall: !!document.querySelector('.hero[data-mode=wall][hidden]') };
    });
    ok(`lab hero ${w}: filmstrip by default; the screen sits on the text column, as wide as it but no taller than the wall, 3:2, its caption and controls under it; the next one peeks in up to the window's edge; no sideways scroll; noindex`, g.wall && Math.abs(g.left) <= 1 && Math.abs(g.hlead) <= 1 && Math.abs(g.w - g.exp) <= 2 && Math.abs(g.bar) <= 1 && g.ratio === 1.5 && g.peek >= 48 && g.peek < g.w / 2 && Math.abs(g.viewR) <= 1 && g.sw <= 0 && /noindex/.test(g.robots), JSON.stringify(g));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-film-${w}.png` });
    if (w === 1920) { await p.close(); continue; }
    // the clip in front plays at normal speed over its still
    await p.mouse.move(5, h - 5); await sleep(1400);
    let s = await p.evaluate(st);
    ok('lab hero: the screen in front plays its clip at 1x', s.v && s.v.in === 0 && !s.v.paused && s.v.rate === 1 && s.v.t > 0 && s.num === '1 / 5' && s.cap === 0 && s.capN === 1, JSON.stringify(s));
    // when it ends, one step: the move token's length and curve
    const e1 = await endClip(p); let seen = [];
    for (let k = 0; k < 30 && !seen.length; k++) { await sleep(50); seen = (await p.evaluate(st)).anims; }
    await sleep(500); s = await p.evaluate(st);
    ok('lab hero: when the clip ends the strip slides one step (280ms, the site curve), the caption and count follow', seen.length === 1 && seen[0][0] === 280 && /cubic-bezier\(0?\.22, ?1, ?0?\.36, ?1\)/.test(seen[0][1]) && s.num === '2 / 5' && s.cap === 1 && s.cur === 1 && s.hidden.join() === 'true,false,true,true,true' && s.tab.slice(0, 5).join() === '-1,0,-1,-1,-1', JSON.stringify({ e1, seen, s }));
    // pointing at it holds it: the clip finishes, the strip waits, and moves on once the pointer leaves
    await sleep(1000); const fb = await (await p.$('.filmstrip .fview')).boundingBox();
    await p.mouse.move(fb.x + 200, fb.y + 200); await sleep(200); const e2 = await endClip(p); await sleep(1500);
    const held = await p.evaluate(st); await p.mouse.move(5, h - 5); await sleep(1500); const went = await p.evaluate(st);
    ok('lab hero: pointing at the strip holds it; leaving lets it go on', e2 && held.num === '2 / 5' && went.num === '3 / 5' && went.cap === 2, JSON.stringify({ e2, held: held.num, went: went.num }));
    // pause: the clip stops and nothing moves; play: it carries on
    for (let k = 0; k < 40; k++) { const v = (await p.evaluate(st)).v; if (v && !v.paused && v.t > .3) break; await sleep(100); } // a clip is playing
    await p.click('.filmstrip .fplay'); await p.mouse.move(5, h - 5); await sleep(1200);
    const pz = await p.evaluate(st); await sleep(1500); const pz2 = await p.evaluate(st);
    ok('lab hero: pause stops the clip and the strip, and the button says Play', pz.play === 'Play' && pz.v && pz.v.paused && pz2.num === pz.num && (!pz2.v || pz2.v.t === pz.v.t), JSON.stringify({ pz, pz2: pz2.num }));
    await p.click('.filmstrip .fplay'); await p.mouse.move(5, h - 5); await sleep(1500); const pl = await p.evaluate(st);
    ok('lab hero: play carries on', pl.play === 'Pause' && pl.v && (!pl.v.paused || pl.v.t > pz.v.t), JSON.stringify(pl));
    // previous / next, round the ends both ways
    await p.click('.filmstrip .fplay'); // paused for the rest, so only the buttons move it
    const nums = [];
    for (const b of ['fprev', 'fprev', 'fprev', 'fnext', 'fnext', 'fnext']) { await p.click('.filmstrip .' + b); await sleep(450); nums.push((await p.evaluate(st)).num); }
    s = await p.evaluate(st);
    ok('lab hero: previous and next step through and wrap round both ends; the caption follows', nums.join() === '2 / 5,1 / 5,5 / 5,1 / 5,2 / 5,3 / 5' && s.cap === 2 && s.cur === 2, nums.join() + ' ' + JSON.stringify(s));
    // the screen peeking in comes forward when clicked; the one in front opens where it's written up
    const nb = await (await p.$$('.filmstrip .fi'))[3].boundingBox(); await p.mouse.click(Math.min(nb.x + 40, w - 10), nb.y + 100); await sleep(500);
    s = await p.evaluate(st);
    ok('lab hero: clicking the screen peeking in brings it forward, no page change', s.num === '4 / 5' && s.url === '/lab/hero/', JSON.stringify(s));
    // keyboard: Tab from the line above lands on the screen in front, which holds the strip; arrows move it
    await p.focus('.hero[data-mode=film] .hlead'); await p.keyboard.press('Tab'); await sleep(200);
    await p.click('.filmstrip .fplay'); await p.mouse.move(5, 895); // play again; focus moves to the button, so tab back to the screen
    await p.focus('.hero[data-mode=film] .hlead'); await p.keyboard.press('Tab'); await sleep(300);
    const kf = await p.evaluate(st); const e3 = await endClip(p); await sleep(1500); const kh = await p.evaluate(st);
    await p.keyboard.press('ArrowRight'); await sleep(450); const k1 = await p.evaluate(st);
    await p.keyboard.press('ArrowLeft'); await sleep(450); await p.keyboard.press('ArrowLeft'); await sleep(450); const k2 = await p.evaluate(st);
    ok('lab hero: Tab lands on the screen in front (the only one in the tab order) and holds the strip; arrow keys move it, caption follows', e3 && kf.focus === 3 && kf.play === 'Pause' && kh.num === '4 / 5' && k1.num === '5 / 5' && k1.cap === 4 && k2.num === '3 / 5' && k2.cap === 2, JSON.stringify({ e3, kf: [kf.focus, kf.num, kf.play], kh: kh.num, k1: k1.num, k2: k2.num }));
    // Enter on the screen in front opens the case study
    await p.focus('.hero[data-mode=film] .hlead'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await sleep(1500);
    ok('lab hero: the screen in front opens where it is written up (the Baze case study)', new URL(p.url()).pathname === '/work/baze/', p.url());
    // the switch: the wall, bleeding off the right edge; the pick stays in the address
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' });
    await p.click('.labsw button[data-mode=wall]'); await sleep(400);
    const wl = await p.evaluate(() => { const r = document.querySelector('.reel').getBoundingClientRect(), col = document.querySelector('.lede').getBoundingClientRect(); return { film: !!document.querySelector('.hero[data-mode=film][hidden]'), left: Math.round(r.left - col.left), right: Math.round(r.right - document.documentElement.clientWidth), h: Math.round(r.height), hash: location.hash, pressed: document.querySelector('.labsw [aria-pressed=true]').dataset.mode, sw: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    ok('lab hero: the switch shows the wall instead, from the text column to the window\'s edge, and keeps the pick in the address', wl.film && Math.abs(wl.left) <= 1 && Math.abs(wl.right) <= 1 && wl.h >= 440 && wl.hash === '#wall' && wl.pressed === 'wall' && wl.sw <= 0, JSON.stringify(wl));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-wall-${w}.png` });
    await p.reload({ waitUntil: 'networkidle0' }); await sleep(300);
    ok('lab hero: a reload keeps the wall', await p.evaluate(() => !document.querySelector('.hero[data-mode=wall]').hidden && !!document.querySelector('.hero[data-mode=film]').hidden));
    await p.close();
  }
  // reduced motion: stills only, nothing moves on its own, the buttons still step (without a slide)
  { const p = await mk({ reduced: true });
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' }); await sleep(3000);
    const r0 = await p.evaluate(st); await p.click('.filmstrip .fnext'); const ra = (await p.evaluate(st)).anims; await sleep(200); const r1 = await p.evaluate(st);
    ok('lab hero, reduced motion: no clip, no auto-advance, no pause button; next still works, without a slide', r0.vids === 0 && r0.num === '1 / 5' && r0.playHidden && ra.length === 0 && r1.num === '2 / 5' && r1.cur === 1 && r1.cap === 1, JSON.stringify({ r0, ra, r1: r1.num }));
    await p.close(); }
  // phones: a swipe moves it, both ways; no sideways scroll
  { const p = await mk({ w: 390, h: 844, mobile: true });
    await p.goto(B + '/lab/hero/', { waitUntil: 'networkidle0' }); await sleep(300);
    await p.evaluate(() => document.querySelector('.filmstrip').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(300);
    const fb = await (await p.$('.filmstrip .fview')).boundingBox(), y = fb.y + fb.height / 2;
    const swipe = async (x1, x2) => { await p.touchscreen.touchStart(x1, y); for (let k = 1; k <= 8; k++) { await p.touchscreen.touchMove(x1 + (x2 - x1) * k / 8, y + k); await sleep(16); } await p.touchscreen.touchEnd(); await sleep(600); };
    await swipe(300, 80); const s1 = await p.evaluate(st); await swipe(80, 330); await swipe(80, 330); const s2 = await p.evaluate(st);
    const a = await p.evaluate(audit), g = await p.evaluate(() => { const f = document.querySelector('.filmstrip'), c = f.getBoundingClientRect(), lis = [...f.querySelectorAll('.fi')], k = lis.findIndex((li) => Math.abs(li.getBoundingClientRect().left - c.left) < 2), n = lis[k + 1].getBoundingClientRect(); return { peek: Math.round(document.documentElement.clientWidth - n.left), w: Math.round(lis[k].getBoundingClientRect().width) }; });
    ok('lab hero 390: swipe left for the next screen, right for the one before (round the start); the next one peeks in; no sideways scroll', s1.num === '2 / 5' && s2.num === '5 / 5' && s2.url === '/lab/hero/' && g.peek >= 24 && g.peek < g.w / 3 && a.sw <= a.W + 1 && a.n === 0, JSON.stringify({ s1: s1.num, s2: s2.num, g, over: a.over }));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-film-390.png` });
    await p.close(); }
  // Korean: the same strip in Korean, linking to the Korean case study
  { const p = await mk();
    await p.goto(B + '/ko/lab/hero/', { waitUntil: 'networkidle0' });
    const k = await p.evaluate(() => ({ href: document.querySelector('.filmstrip .fi a').getAttribute('href'), cap: document.querySelector('.fcap>span:not([hidden])').textContent, alt: document.querySelector('.filmstrip .fi img').alt, btn: document.querySelector('.filmstrip .fnext').getAttribute('aria-label') }));
    ok('lab hero /ko/: Korean captions, alt text and controls; screens open the Korean case study', k.href === '/ko/work/baze/' && /[가-힣]/.test(k.cap) && /[가-힣]/.test(k.alt) && /[가-힣]/.test(k.btn), JSON.stringify(k));
    await p.screenshot({ path: `${OUT}/shots/lab-hero-film-ko-1440.png` });
    await p.close(); }
};
