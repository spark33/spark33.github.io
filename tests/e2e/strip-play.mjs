import { B, sleep, ok, mk as page, launch } from '../helpers.mjs';

// What moves inside the pictures of the home's strip (src/scripts/strip-play.ts): one after another, only on screen, from the still picture and
// back to it; the button stops it; and with reduced motion, ?still=1 or data saver there's only the still picture.
// a page in a browser of its own: in one that's shared, every tab but the last is hidden, and nothing moves in a hidden tab
const mk = async (o = {}) => { const b = await launch(), p = await page({ ...o, ctx: b }); p.close = () => b.close(); return p; };
const IDS = ['palette', 'the-sheet', 'redesign-skill', 'data-model', 'sola'], pic = (s) => `.strip a[href="#story-${s}"] .strip-pic`;
const state = (p) => p.evaluate(() => { const b = document.querySelector('.strip-b'); return { on: [...document.querySelectorAll('.strip .strip-lay.on')].map((l) => { const a = l.getAnimations()[0]; return { id: l.closest('a').hash.slice(7), run: a.playState, t: a.currentTime }; }), layers: document.querySelectorAll('.strip-lay').length, label: b.textContent, shown: getComputedStyle(b).visibility === 'visible' }; });
const playing = (p, s) => p.waitForFunction((q) => document.querySelector(q + ' .strip-lay.on'), { timeout: 14000, polling: 30 }, pic(s)).then(() => true, () => false);
// every start and stop, with the time
const watch = (p) => p.evaluateOnNewDocument(() => { window.__log = []; addEventListener('DOMContentLoaded', () => new MutationObserver((m) => m.forEach((x) => { if (!x.target.matches('.strip-lay')) return; const on = x.target.classList.contains('on'); if (on !== / on|^on/.test(x.oldValue || '')) window.__log.push([x.target.closest('a')?.hash.slice(7), on, Math.round(performance.now())]); })).observe(document.querySelector('.strip'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true })); });
const shot = async (p, s) => { const r = await p.$eval(pic(s), (e) => { const b = e.getBoundingClientRect(); return { x: Math.max(0, b.x), y: b.y, width: Math.min(b.width, innerWidth - Math.max(0, b.x)), height: Math.min(b.height, innerHeight - b.y) }; }); return p.screenshot({ clip: r, encoding: 'base64', captureBeyondViewport: false }); };
// the share of pixels two shots differ in, clearly
const differ = (p, a, b) => p.evaluate(async (x) => { const d = await Promise.all(x.map(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; })); let n = 0; for (let i = 0; i < d[0].length; i += 4) if (Math.abs(d[0][i] - d[1][i]) + Math.abs(d[0][i + 1] - d[1][i + 1]) + Math.abs(d[0][i + 2] - d[1][i + 2]) > 120) n++; return +(n / (d[0].length / 4)).toFixed(4); }, [a, b]);
const freeze = (p, s, t) => p.evaluate((q, t) => { const l = document.querySelector(q + ' .strip-lay'), a = l.getAnimations({ subtree: true }), ms = l.getAnimations()[0].effect.getTiming().duration; a.forEach((x) => { x.pause(); x.currentTime = t < 0 ? ms + t : t; }); return ms; }, pic(s), t);
// the mouse over the row, on none of the pictures: the row stands still (strip-drift looks at how it moves)
const park = async (p) => p.mouse.move(100, await p.$eval('.strip ul', (u) => u.getBoundingClientRect().top + 3));
const show = (p, s) => p.evaluate((q) => { const u = document.querySelector('.strip ul'), l = document.querySelector(q).closest('li'); u.scrollTo({ left: l.offsetLeft - u.firstElementChild.offsetLeft, behavior: 'instant' }); }, pic(s));

export default async () => {
  const jobs = [
    // turns, at 1440: only the pictures at least half on screen, left to right, never close together, and nothing before the page is in
    async () => { const p = await mk(), got = []; await watch(p); p.on('response', async (r) => { if (/\/strip\//.test(r.url())) got.push([r.url().split('/').pop(), +(r.headers()['content-length'] || 0)]); });
      let early = 0; p.on('request', (r) => { if (/-bare-/.test(r.url()) && !loaded) early++; }); let loaded = false; p.on('load', () => { loaded = true; });
      await p.goto(B + '/', { waitUntil: 'load' }); await park(p); await sleep(15000);
      const log = await p.evaluate(() => window.__log), on = log.filter((x) => x[1]), half = await p.$$eval('.strip-pic', (l) => l.filter((e) => { const b = e.getBoundingClientRect(); return (Math.min(innerWidth, b.right) - b.left) / b.width >= .5; }).length);
      let now = 0, most = 0; for (const [, x] of log) { now += x ? 1 : -1; most = Math.max(most, now); }
      ok('strip-play: the pictures on screen take turns from left to right, at least 2.3s apart, never more than two at once', half === 3 && on.slice(0, 3).map((x) => x[0]).join() === IDS.slice(0, 3).join() && on.every((x) => IDS.indexOf(x[0]) < half) && on.every((x, i) => !i || x[2] - on[i - 1][2] >= 2300) && most <= 2, JSON.stringify([log, most, half]));
      const rest = IDS.slice(0, 3).map((s) => { const a = on.filter((x) => x[0] === s), off = log.filter((x) => x[0] === s && !x[1]); return a[1] ? a[1][2] - off[0][2] : 99999; });
      ok('strip-play: and each rests at least 7s before it goes again', rest.every((x) => x >= 6950) && on.length > 3, rest.join());
      const extra = got.filter((x) => /-bare-/.test(x[0])), kb = extra.reduce((n, x) => n + x[1], 0) / 1000;
      ok('strip-play: it loads one more picture for each of them, after the page, under 70KB in all', !early && extra.length === 3 && kb > 10 && kb < 70, JSON.stringify([early, kb, extra]));
      await p.close(); },

    // each one starts on the still picture and ends on it, in both languages; and its layers sit where the picture's parts are
    ...['', '/ko'].map((L) => async () => { const p = await mk(); 
      for (const s of IDS) {
        await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' }); await park(p); await show(p, s); await sleep(200); const was = await shot(p, s);
        await p.goto(B + L + '/', { waitUntil: 'networkidle0' }); await park(p); await show(p, s); const up = await playing(p, s); if (!up) { ok(`strip-play ${L || 'en'} ${s}: it plays`, false); continue; }
        await freeze(p, s, 0); await sleep(80); const a = await differ(p, was, await shot(p, s)); await freeze(p, s, 1000); await sleep(80); const mid = await differ(p, was, await shot(p, s)); await freeze(p, s, -181); await sleep(80); const z = await differ(p, was, await shot(p, s));
        ok(`strip-play ${L || 'en'} ${s}: it starts on the still picture, shows something else, and ends on the still picture`, a < .002 && mid > .004 && z < .015, JSON.stringify([a, mid, z]));
      }
      await p.close(); }),

    // the pen: every line in the order it was drawn, one at a time, and nothing else in the picture moves. On a phone that turns, the wide picture gets the wide one's
    async () => { const p = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await park(p);
      for (const s of IDS.slice(0, 4)) { await show(p, s); await playing(p, s); const r = await p.$eval(pic(s) + ' .strip-lay', (l) => { const all = l.getAnimations({ subtree: true }), at = [...l.querySelectorAll('mask path')].map((e) => { const t = e.getAnimations().find((a) => a.effect.getKeyframes().some((k) => 'strokeDashoffset' in k)).effect.getTiming(); return [t.delay, t.delay + t.duration]; }); return { at, ms: all[0].effect.getTiming().duration, other: all.filter((a) => a.effect.target !== l && !a.effect.target.closest('mask')).length }; });
        ok(`strip-play ${s}: the pen draws one line after another, over before a third picture starts, and the screen doesn't move`, r.at.length >= 3 && r.at.every((x, i) => !i || x[0] >= r.at[i - 1][1]) && r.at[0][0] >= 300 && r.at.at(-1)[1] < r.ms - 180 && r.ms < 4800 && !r.other, JSON.stringify(r)); }
      await p.close(); },
    async () => { const p = await mk({ w: 390, h: 844 }); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await park(p); await playing(p, 'palette'); const src = () => p.$eval(pic('palette'), (e) => [e.querySelector('img').currentSrc, e.querySelector('image').getAttribute('href')].map((x) => x.split('/').pop())), a = await src();
      await p.setViewport({ width: 1024, height: 844 }); await park(p); await sleep(1500); const up = await playing(p, 'palette'), b = await src(); ok('strip-play: a phone that turns gets the wide picture and the wide motion', a.every((x) => x === 'palette-en-phone.webp') && up && b.every((x) => x === 'palette-en.webp'), JSON.stringify([a, b])); await p.close(); },

    // the button: its name in both languages, the keyboard, and it stays stopped on the next pages
    ...[['', 'Pause the animation', 'Play the animation'], ['/ko', '애니메이션 멈추기', '애니메이션 재생']].map(([L, stop, go]) => async () => { const p = await mk(); await p.goto(B + L + '/', { waitUntil: 'networkidle0' }); await park(p); await playing(p, 'palette'); await sleep(500);
      const a = await state(p), size = await p.$eval('.strip-b', (e) => { const b = e.getBoundingClientRect(); return [b.width, b.height]; });
      await p.focus('.under-strip a:last-of-type'); await p.keyboard.press('Tab'); const there = await p.evaluate(() => document.activeElement.className); await p.keyboard.press('Enter'); await sleep(500); const b = await state(p); await sleep(3000); const c = await state(p);
      ok(`strip-play ${L || 'en'}: the button is the next stop after the links, 44px, and stops everything on the still pictures`, a.on.length > 0 && a.shown && a.label === stop && /strip-b/.test(there) && size.join() === '44,44' && b.label === go && !b.on.length && !c.on.length, JSON.stringify([a, there, size, b, c]));
      await p.evaluate(() => document.querySelector('.snav .links a[href$="/work/"]').click()); await sleep(1200); await p.goBack(); await sleep(3500); const d = await state(p);
      ok(`strip-play ${L || 'en'}: still stopped after another page`, !d.on.length && d.label === go && d.shown, JSON.stringify(d));
      await p.focus('.strip-b'); await p.keyboard.press('Space'); await sleep(700); const e = await state(p);
      ok(`strip-play ${L || 'en'}: and it starts again from there`, e.on.length === 1 && e.on[0].run === 'running' && e.label === stop, JSON.stringify(e));
      await p.close(); }),

    // it holds still off screen, in a hidden tab, and while the row moves, and goes on from there
    async () => { const p = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await park(p);
      const holds = async (name, off, on) => { await playing(p, 'palette'); await sleep(200); await off(); await sleep(250); const a = await state(p); await sleep(600); const b = await state(p); await on(); await sleep(350); const c = await state(p); const [x, y, z] = [a, b, c].map((s) => s.on.find((o) => o.id === 'palette'));
        ok(`strip-play: it holds still ${name}, and goes on where it was`, x?.run === 'paused' && y?.t === x.t && z?.run === 'running' && z.t > y.t && z.t - y.t < 800 && b.on.length === a.on.length, JSON.stringify([a, b, c])); await p.waitForFunction((q) => !document.querySelector(q + ' .strip-lay.on'), { timeout: 9000 }, pic('palette')); };
      await holds('off screen', () => p.evaluate(() => scrollTo({ top: 1600, behavior: 'instant' })), () => p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })));
      const hide = (v) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { get: () => v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
      await holds('in a hidden tab', () => hide(true), () => hide(false));
      const y = await p.$eval(pic('palette'), (e) => e.getBoundingClientRect().top + 60);
      await holds('while you drag the row', async () => { await p.mouse.move(900, y); await p.mouse.down(); await p.mouse.move(860, y, { steps: 4 }); }, async () => { await p.mouse.move(900, y, { steps: 4 }); await sleep(120); await p.mouse.up(); await sleep(400); });
      await p.close(); },

    // a click in the middle of it: the copy that travels is the picture as it is at that moment, and what was on it is gone when it lands
    async () => { const p = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await park(p);
      for (const [s, t] of [['palette', 2250], ['data-model', 1800], ['the-sheet', 1450], ['sola', 700]]) {
        await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await show(p, s); await playing(p, s); await freeze(p, s, t);
        const c = await p.createCDPSession(); await c.send('Animation.enable'); await c.send('Animation.setPlaybackRate', { playbackRate: .05 });
        const xy = await p.$eval(pic(s), (e) => { const b = e.getBoundingClientRect(); return [b.left + 100, b.top + 60]; }); await p.mouse.click(...xy); await sleep(120);
        const r = await p.evaluate((q) => { const from = document.querySelector(q), to = document.querySelector('.strip-fly .strip-pic'); if (!to) return null;
          const css = (e) => [...e.querySelectorAll('.strip-lay *')].map((x) => { const c = getComputedStyle(x), m = new DOMMatrix(c.transform); return [c.clipPath, (m.f / (e.offsetHeight || 1)).toFixed(3), m.a.toFixed(2), x.closest('.strip-lay').contains(x) && (+c.opacity).toFixed(2), parseFloat(c.strokeDashoffset).toFixed(3)].join('|'); });
          const a = css(from), b = css(to), lay = to.querySelector('.strip-lay'), end = lay.getAnimations().at(-1); end.pause(); end.currentTime = end.effect.getTiming().duration;
          return { n: a.length, same: a.filter((x, i) => x === b[i]).length, odd: a.map((x, i) => [x, b[i]]).filter(([x, y]) => x !== y).slice(0, 2), held: from.querySelector('.strip-lay').getAnimations()[0]?.playState, end: +getComputedStyle(lay).opacity }; }, pic(s));
        ok(`strip-play ${s}: clicked in the middle of it, the picture leaves as it is and lands as the still one, and the row holds still meanwhile`, !!r && r.n > 0 && r.same === r.n && r.held === 'paused' && r.end === 0, JSON.stringify(r));
        await c.send('Animation.setPlaybackRate', { playbackRate: 1 }); await c.detach(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await park(p);
      }
      await p.close(); },

    // nothing of it with reduced motion, ?still=1 or data saver: no layer, no extra file, no button; and none of it on paper
    ...[['reduced motion', { reduced: true }, '/'], ['?still=1', {}, '/?still=1'], ['data saver', {}, '/']].map(([name, o, q]) => async () => { const p = await mk(o); let extra = 0; p.on('request', (r) => { if (/-bare-/.test(r.url())) extra++; });
      if (name === 'data saver') await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
      await p.goto(B + q, { waitUntil: 'networkidle0' }); await park(p); await sleep(3500); const s = await state(p);
      ok(`strip-play, ${name}: the still pictures and no button`, !s.layers && !extra && !s.shown, JSON.stringify([s, extra])); await p.close(); }),
    async () => { const p = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await park(p); await playing(p, 'palette'); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await sleep(400); const s = await state(p); await sleep(3000); const t = await state(p);
      ok('strip-play: reduced motion switched on halfway ends it', !s.on.length && !t.on.length && !t.shown, JSON.stringify([s, t])); await p.close(); },

    // a phone: one picture is on screen, the button is in the links' last row, and nothing shifted when it came
    ...['', '/ko'].map((L) => async () => { const p = await mk({ w: 390, h: 844, mobile: true }); await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
      await p.goto(B + L + '/', { waitUntil: 'load' }); await sleep(7000); const s = await state(p), r = await p.evaluate(() => { const [b, ...a] = ['.strip-b', '.under-strip a:last-of-type', '.under-strip'].map((q) => document.querySelector(q).getBoundingClientRect()); return { row: Math.abs(b.top - a[0].top), clear: b.left - a[0].right, low: Math.abs(b.bottom - a[1].bottom), over: document.documentElement.scrollWidth - innerWidth, cls: window.__cls }; });
      ok(`strip-play phone ${L || 'en'}: the button ends the links' last row, or has the next one, clear of the links, with no layout shift`, s.shown && (r.row <= 1 ? r.clear > 8 : Math.abs(r.row - 44) <= 1) && r.low <= 1 && r.over <= 0 && r.cls < .02, JSON.stringify([s, r])); await p.close(); }),
  ];
  await Promise.all([...Array(4)].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
};
