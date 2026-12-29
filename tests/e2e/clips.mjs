import { B, sleep, ok, mk } from '../helpers.mjs';

// Clips (2026-12-28): a short silent film in a picture's place. Nothing of it loads before you reach it; it plays once by itself, a button stops it and
// plays it again, and it stops while it's off screen. The color essay's waits for a press on the English page, where its picture is translated and the film isn't. Reduced motion, data saver and, for the planning board's, a phone: a picture with a play button.
const ON = [['/', '#story-palette', 'screens'], ['/work/the-sheet/', 'main', 'request'], ['/work/palette/', 'main', 'screens']];
const at = (p, sel) => p.evaluate((sel) => { const c = document.querySelector(sel + ' .clip'), v = c.querySelector('video'), b = c.querySelector('.clip-b'), a = c.querySelector('a.vplay'), r = (e) => { const x = e.getBoundingClientRect(); return [x.left, x.top + scrollY, x.width, x.height].map(Math.round).join(); }, s = b?.getBoundingClientRect(), k = c.getBoundingClientRect(), i = c.querySelector('img');
  return { on: c.classList.contains('on'), paused: v.paused, ended: v.ended, t: v.currentTime, dur: v.duration, src: v.currentSrc.split('/').at(-1), sound: v.muted, controls: v.controls, b: b && b.textContent, bs: s && [s.width, s.height].join(), inside: !s || (s.right <= k.right && s.bottom <= k.bottom), a: a && a.textContent, box: r(c), img: r(i), pic: i.currentSrc.split('/').at(-1), alt: i.alt.length, cap: r(c.closest('figure').querySelector('figcaption')), h: document.documentElement.scrollHeight }; }, sel);
const show = async (p, sel) => { await p.evaluate((s) => document.querySelector(s + ' .clip').scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(300); };
const until = (p, sel, f, t = 9000) => p.waitForFunction((s, f) => new Function('v', 'return ' + f)(document.querySelector(s + ' .clip video')), { timeout: t }, sel, f).then(() => true, () => false);

export default async () => {
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const L of ['', '/ko']) for (const [path, sel, name] of ON) {
    const p = await mk({ w, h, mobile }), tag = `clip ${w} ${L}${path} ${name}`, asked = []; p.on('request', (q) => { if (/\.mp4/.test(q.url())) asked.push(new URL(q.url()).pathname); });
    const tap = mobile && name === 'request', wait = !L && name === 'screens', W = L ? ['영상 재생', '영상 멈추기', '영상 다시 보기'] : ['Play the video', 'Pause the video', 'Play the video again'];
    await p.goto(B + L + path, { waitUntil: 'networkidle0' }); const mine = () => asked.filter((u) => u.includes('/' + name));
    ok(`${tag}: nothing of the film loads with the page`, !mine().length, asked.join());
    await show(p, sel); await p.evaluate((s) => document.querySelector(s + ' .clip img').decode(), sel); const a = await at(p, sel);
    if (tap) {
      await sleep(900); const z = await at(p, sel);
      ok(`${tag}: a phone gets the part of the board with the new tasks and a play button; nothing plays or loads`, z.paused && !z.on && !z.b && z.a === W[0] && z.pic === 'request-phone.webp' && z.img === z.box && z.alt > 60 && !mine().length, JSON.stringify([z, asked]));
      await p.tap(sel + ' .clip a.vplay'); const went = await until(p, sel, 'v.currentTime > .2'), y = await at(p, sel);
      ok(`${tag}: a tap plays it, with the browser's controls`, went && y.on && y.controls && !y.a, JSON.stringify(y));
      const full = await p.evaluate(() => document.fullscreenElement?.tagName); if (full) { await p.evaluate(() => document.exitFullscreen()); await sleep(500); const x = await at(p, sel); ok(`${tag}: leaving full screen brings the picture and its button back`, x.paused && !x.on && x.a === W[0] && !x.controls, JSON.stringify(x)); } else ok(`${tag}: full screen, where a phone can read it`, false, String(full));
    } else if (wait) {
      await sleep(1200); const z = await at(p, sel);
      ok(`${tag}: it waits as a translated picture with a play button; nothing plays or loads`, z.paused && !z.on && !z.b && z.a === W[0] && z.pic === (mobile ? 'screens-en-phone.webp' : 'screens-en.webp') && z.img === z.box && z.alt > 60 && !mine().length, JSON.stringify([z, asked]));
      if (mobile) await p.tap(sel + ' .clip a.vplay'); else { await p.focus(sel + ' .clip a.vplay'); await p.keyboard.press('Enter'); }
      const went = await until(p, sel, 'v.currentTime > .3'), y = await at(p, sel);
      ok(`${tag}: a press plays ${mobile ? 'the small file' : 'the big file'} where the picture was, with the browser's controls; nothing moves`, went && y.on && y.controls && y.sound && !y.a && y.src === (mobile ? 'screens-small.mp4' : 'screens.mp4') && y.box === a.box && y.cap === a.cap && y.h === a.h, JSON.stringify([a, y]));
    } else {
      const went = await until(p, sel, 'v.currentTime > .3'), z = await at(p, sel);
      ok(`${tag}: it plays by itself when you reach it, silent, where the picture was; nothing moves`, went && z.on && !z.paused && z.sound && !z.controls && z.b === W[1] && !z.a && z.bs === '44,44' && z.inside && z.box === a.box && z.img === z.box && z.cap === a.cap && z.h === a.h, JSON.stringify([a, z]));
      ok(`${tag}: ${mobile ? 'the small file' : 'the big file'}`, z.src === (mobile ? name + '-small.mp4' : name + '.mp4'), z.src);
      const btn = sel + ' .clip-b'; if (mobile) await p.tap(btn); else if (L) { await p.focus(btn); await p.keyboard.press('Enter'); } else await p.click(btn); await sleep(250); const s = await at(p, sel);
      ok(`${tag}: the button stops it and says Play`, s.paused && s.b === W[0], JSON.stringify(s));
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(300); await show(p, sel); await sleep(400); const k = await at(p, sel); ok(`${tag}: one you stopped stays stopped when you come back`, k.paused && Math.abs(k.t - s.t) < .1, `${s.t} ${k.t}`);
      if (mobile) await p.tap(btn); else await p.click(btn); await until(p, sel, '!v.paused'); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(500); const off = await at(p, sel); ok(`${tag}: it waits while it's off screen`, off.paused && !off.ended, JSON.stringify(off));
      await show(p, sel); const again = await until(p, sel, '!v.paused'); await p.evaluate((s) => { const v = document.querySelector(s + ' .clip video'); v.playbackRate = 12; }, sel); const over = await until(p, sel, 'v.ended'); await sleep(300); await p.evaluate((s) => { document.querySelector(s + ' .clip video').playbackRate = 1; }, sel); const e = await at(p, sel);
      ok(`${tag}: it goes on when you're back, ends, stays on its last frame and offers it again`, again && over && e.ended && e.on && e.b === W[2], JSON.stringify(e));
      if (mobile) await p.tap(btn); else await p.click(btn); ok(`${tag}: the button plays it again`, await until(p, sel, '!v.paused && !v.ended && v.currentTime < v.duration - 1'));
    }
    await p.close();
  }
  // no motion asked for, or no data to spare: a picture and a play button, and a click plays it in place
  for (const how of ['reduced motion', 'data saver', '?still=1']) for (const [path, sel, name] of ON.slice(0, 2)) {
    const p = await mk(), asked = []; p.on('request', (q) => { if (q.url().includes('/' + name) && /\.mp4/.test(q.url())) asked.push(q.url()); });
    if (how === 'reduced motion') await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    if (how === 'data saver') await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }));
    await p.goto(B + path + (how === '?still=1' ? how : ''), { waitUntil: 'networkidle0' }); await show(p, sel); await sleep(1200); const z = await at(p, sel);
    ok(`clip ${how}, ${name}: it stays a picture with a play button, and nothing loads`, z.paused && !z.on && !z.b && z.a === 'Play the video' && !asked.length, JSON.stringify([z, asked]));
    await p.click(sel + ' .clip a.vplay'); ok(`clip ${how}, ${name}: a click plays it`, await until(p, sel, 'v.currentTime > .2') && (await at(p, sel)).controls); await p.close();
  }
  // a page swap: the next page's clip works, and the way back starts afresh
  { const p = await mk(); await p.goto(B + '/ko/', { waitUntil: 'networkidle0' }); await show(p, '#story-palette'); await until(p, '#story-palette', 'v.currentTime > .2');
    await p.evaluate(() => document.querySelector('#story-palette .links a').click()); await p.waitForFunction(() => location.pathname === '/ko/work/palette/', { timeout: 6000 }); await sleep(900); await show(p, 'main'); ok('clip: plays after a page swap', await until(p, 'main', 'v.currentTime > .2'));
    await p.goBack(); await p.waitForFunction(() => location.pathname === '/ko/', { timeout: 6000 }); await sleep(900); await show(p, '#story-palette'); ok('clip: and on the way back', await until(p, '#story-palette', 'v.currentTime > .2')); await p.close(); }
};
