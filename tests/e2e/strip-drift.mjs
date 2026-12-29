import { B, sleep, ok, mk as page, launch } from '../helpers.mjs';

// The home's strip moves by itself (src/scripts/strip-drift.ts): at one speed, never under the mouse, a finger or the keyboard's focus, with no end and no seam;
// the button stops it; and with reduced motion, ?still=1 or data saver it's the plain row.
// a page in a browser of its own: a hidden tab gets no frames
const mk = async (o = {}) => { const b = await launch(), p = await page({ ...o, ctx: b }); p.close = () => b.close(); return p; };
const at = (p) => p.evaluate(() => { const u = document.querySelector('.strip ul'); return { t: performance.now(), x: u.scrollLeft, n: u.children.length, moves: u.hasAttribute('data-drift') }; });
// how far it goes by itself in ms
const goes = async (p, ms) => { const a = await at(p); await sleep(ms); return (await at(p)).x - a.x; };
const going = (p, timeout = 8000) => p.waitForFunction(() => document.querySelector('.strip ul').hasAttribute('data-drift'), { timeout, polling: 50 }).then(() => true, () => false);
const over = async (p) => { const y = await p.$eval('.strip-pic', (e) => e.getBoundingClientRect().top + 80); await p.mouse.move(500, y); await sleep(100); return y; };
const open = async (o, path = '/') => { const p = await mk(o); await p.goto(B + path, { waitUntil: 'load' }); return p; };

export default async () => {
  const jobs = [
    // the speed, on a desktop and on a phone, in both languages; nothing on the page shifts
    ...[[1440, 900, false, '/'], [1440, 900, false, '/ko/'], [390, 844, true, '/'], [390, 844, true, '/ko/']].map(([w, h, mobile, path]) => async () => {
      const p = await mk({ w, h, mobile }); await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
      await p.goto(B + path, { waitUntil: 'load' }); const on = await going(p), pts = []; for (let i = 0; i < 9; i++) { pts.push(await at(p)); await sleep(500); }
      const a = pts[0], z = pts[8], speed = (z.x - a.x) / (z.t - a.t) * 1000, r = await p.evaluate(() => ({ cls: window.__cls, over: document.documentElement.scrollWidth - innerWidth }));
      ok(`strip-drift ${w} ${path}: it moves to the left at 35px a second, all the time, and shifts nothing`, on && speed > 32 && speed < 37 && pts.every((x, i) => !i || x.x > pts[i - 1].x) && r.cls < .02 && r.over <= 0, JSON.stringify([speed, r]));
      await p.close(); }),

    // the mouse: stops dead, the wheel still works, a drag still works, and it goes on when the mouse has left
    async () => { const p = await open(); await going(p); const y = await over(p), still = await goes(p, 1500);
      ok('strip-drift: it stands still under the mouse', still === 0, String(still));
      const a = await at(p); await p.mouse.wheel({ deltaX: 300 }); await sleep(600); const b = await at(p); ok('strip-drift: a sideways wheel moves it, and it stays there', Math.abs(b.x - a.x - 300) < 3 && await goes(p, 4000) === 0, JSON.stringify([a.x, b.x]));
      await p.mouse.move(500, 100); await sleep(150); const go = await goes(p, 1000); ok('strip-drift: it goes on as soon as the mouse has left', go > 25 && go < 45, String(go));
      await p.mouse.move(900, y); await p.mouse.down(); const c = await at(p); await p.mouse.move(700, y, { steps: 8 }); const d = await at(p); await p.mouse.up(); await sleep(1500);
      ok('strip-drift: a drag takes it along, and it rests', Math.abs(d.x - c.x - 200) < 12 && await goes(p, 1000) === 0, JSON.stringify([c.x, d.x])); await p.mouse.move(500, 100); ok('strip-drift: and then it goes on too', await going(p));
      await p.close(); },

    // moved by something else (a scrollbar, a key, a script): it waits three seconds and goes on from there
    async () => { const p = await open(); await going(p); await p.evaluate(() => { document.querySelector('.strip ul').scrollLeft = 900; }); await sleep(200); const a = await at(p), b = await goes(p, 2000); ok('strip-drift: moved to another place, it waits there', a.x >= 899 && a.x < 903 && b === 0, JSON.stringify([a.x, b])); ok('strip-drift: and goes on from it', await going(p) && (await at(p)).x < 960); await p.close(); },

    // a finger holds it, moves it, and it waits after that
    async () => { const p = await open({ w: 390, h: 844, mobile: true }); await going(p); const c = await p.createCDPSession(), y = await p.$eval('.strip-pic', (e) => e.getBoundingClientRect().top + 60), touch = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
      await touch('touchStart', 300); await sleep(100); const still = await goes(p, 1200), a = await at(p); for (let x = 280; x >= 120; x -= 20) { await touch('touchMove', x); await sleep(16); } await sleep(200); const b = await at(p); await touch('touchEnd'); await sleep(900); const rest = await goes(p, 1200);
      ok('strip-drift: a finger holds the row, moves it, and it rests for a while after that', still === 0 && b.x - a.x > 100 && rest === 0, JSON.stringify([still, b.x - a.x, rest])); ok('strip-drift: and then it goes on', await going(p)); await p.close(); },

    // the button, in the page's words, stops the row too
    async () => { const p = await open(); await going(p); await p.focus('.strip-b'); await p.keyboard.press('Enter'); await sleep(150); const a = await goes(p, 1500); await p.keyboard.press('Enter'); await sleep(300); const b = await goes(p, 1000); ok('strip-drift: the button under it stops it and starts it again', a === 0 && b > 25, JSON.stringify([a, b])); await p.close(); },

    // the pictures again: not in the tab order, not read out; the keyboard's focus holds the row
    async () => { const p = await open(); await going(p);
      const r = await p.evaluate(() => { const li = [...document.querySelectorAll('.strip li')], again = li.filter((l) => l.ariaHidden === 'true'); return { real: li.length - again.length, again: again.length, out: again.every((l) => l.querySelector('a').tabIndex === -1), same: again.every((l, i) => l.querySelector('a').hash === li[i % 5].querySelector('a').hash), ids: new Set([...document.querySelectorAll('[id]')].map((e) => e.id)).size === document.querySelectorAll('[id]').length }; });
      ok('strip-drift: five pictures for everyone, and the same five again for the eye only', r.real === 5 && r.again >= 10 && r.again % 5 === 0 && r.out && r.same && r.ids, JSON.stringify(r));
      await p.focus('.snav .langto'); const stops = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); stops.push(await p.evaluate(() => document.activeElement.closest('.strip a')?.hash || '')); if (i === 1) { await sleep(300); ok('strip-drift: it stands still while a key has the focus in it', await goes(p, 1200) === 0); } }
      ok('strip-drift: Tab goes through five pictures and on', stops.slice(0, 5).every((s) => s) && new Set(stops.slice(0, 5)).size === 5 && !stops[5], stops.join()); await p.close(); },

    // no end: after two rounds it steps back by one, and what's on screen is the same
    ...[[1440, 900], [390, 844], [2560, 1200]].map(([w, h]) => async () => { const p = await open({ w, h }); await going(p);
      await p.evaluate(() => { const u = document.querySelector('.strip ul'), round = u.querySelector('li[aria-hidden]').offsetLeft - u.firstElementChild.offsetLeft, see = () => [...u.children].map((l) => [l.querySelector('a').hash, l.getBoundingClientRect()]).filter(([, b]) => b.right > 0 && b.left < innerWidth).map(([s, b]) => [s, b.left]);
        u.scrollLeft = 2 * round - 40; let was = u.scrollLeft, saw = see(); const f = () => { const x = u.scrollLeft, now = see(); if (x < was - 200) window.__seam = { step: was - x, round, saw, now, room: u.scrollWidth - u.clientWidth - was }; was = x; saw = now; requestAnimationFrame(f); }; f(); });
      const s = await p.waitForFunction(() => window.__seam, { timeout: 45000 }).then((x) => x.jsonValue(), () => null);
      ok(`strip-drift ${w}: it steps back by one round and the same pictures are in the same places`, !!s && Math.abs(s.step - s.round) < 4 && s.saw.length === s.now.length && s.saw.every(([a, l], i) => a === s.now[i][0] && Math.abs(l - s.now[i][1]) < 4) && s.room > 0, JSON.stringify(s)); await p.close(); }),

    // a click on one of the pictures that stand there again: the same trip to the same story
    async () => { const p = await open(); await going(p); await p.evaluate(() => { const u = document.querySelector('.strip ul'), l = u.querySelectorAll('li[aria-hidden]')[1]; u.scrollLeft = l.offsetLeft - u.firstElementChild.offsetLeft; }); await sleep(200);
      const xy = await p.$$eval('.strip li[aria-hidden] .strip-pic', (l) => { const b = l[1].getBoundingClientRect(); return [b.left + 100, b.top + 60]; }); await p.mouse.click(...xy); await sleep(120); const fly = await p.evaluate(() => document.querySelectorAll('.strip-fly').length); await sleep(900);
      const r = await p.evaluate(() => ({ hash: location.hash, top: document.querySelector('#story-the-sheet h3').getBoundingClientRect().top, on: !!document.activeElement.closest('[aria-hidden]') })); ok('strip-drift: a click on a picture that stands there again goes to its story too', fly === 1 && r.hash === '#story-the-sheet' && r.top >= 0 && r.top < 160 && !r.on, JSON.stringify([fly, r])); await p.close(); },

    // it and the pen: the pictures go on taking turns while the row moves, and none stands half drawn
    async () => { const p = await open(); await going(p); const seen = new Set(); let half = 0, most = 0; for (let i = 0; i < 80; i++) { const s = await p.evaluate(() => [...document.querySelectorAll('.strip-lay.on')].map((l) => { const b = l.getBoundingClientRect(); return [l.closest('a').hash, l.getAnimations()[0].playState, b.right > 2 && b.left < innerWidth - 2, document.querySelector('.strip ul').hasAttribute('data-drift')]; }));
        s.forEach(([id, run, see, moves]) => { if (moves && run === 'running') seen.add(id); if (moves && see && run === 'paused') half++; }); most = Math.max(most, s.filter((x) => x[2]).length); await sleep(150); }
      ok('strip-drift: the pen goes on drawing in pictures that move, one after another', seen.size >= 3 && half <= 2 && most <= 2, JSON.stringify([[...seen], half, most])); await p.close(); },

    // off screen it waits
    async () => { const p = await open(); await going(p); await p.evaluate(() => scrollTo({ top: 1800, behavior: 'instant' })); await sleep(300); const a = await goes(p, 1200); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(300); const b = await goes(p, 1000); ok('strip-drift: off screen it waits', a === 0 && b > 25, JSON.stringify([a, b])); await p.close(); },

    // none of it
    ...[['reduced motion', { reduced: true }, '/'], ['?still=1', {}, '/?still=1'], ['data saver', {}, '/']].map(([name, o, q]) => async () => { const p = await mk(o); if (name === 'data saver') await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
      await p.goto(B + q, { waitUntil: 'networkidle0' }); await sleep(2500); const a = await at(p), b = await goes(p, 1200), snap = await p.$eval('.strip ul', (u) => getComputedStyle(u).scrollSnapType); ok(`strip-drift, ${name}: five pictures that stand still`, a.n === 5 && a.x === 0 && b === 0 && /^x/.test(snap), JSON.stringify([a, b, snap])); await p.close(); }),
    async () => { const p = await open(); await going(p); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await sleep(200); const a = await goes(p, 1200); ok('strip-drift: reduced motion switched on halfway stops it', a === 0, String(a)); await p.close(); },
  ];
  await Promise.all([...Array(4)].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
};
