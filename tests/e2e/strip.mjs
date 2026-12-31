import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { B, CARDS, ROOT, sleep, ok, mk, launch } from '../helpers.mjs';
import { NOTED, WIDE, PHONE, CARD } from '../../src/data/noted.ts';
import { fileOf, noted, pick } from '../../src/lib/noted.ts';
const PEN = JSON.parse(fs.readFileSync(ROOT + 'src/data/strip-pen.json', 'utf8'));

// The home's strip: the pictures have no blue around them, the screens in them are the piece's own files with pen notes that cover nothing on them, one you click travels to its story, a mouse can drag the row, and nothing
// moves with reduced motion. (What moves inside the pictures is in strip-play, what the strip shows in home, a finger on it in touch.)
const row = (p) => p.evaluate(() => { const u = document.querySelector('.strip ul'), f = u.firstElementChild; return { x: u.scrollLeft, cls: u.className, stops: [...u.children].map((l) => Math.min(l.offsetLeft - f.offsetLeft, u.scrollWidth - u.clientWidth)), hash: location.hash, y: scrollY, fly: document.querySelectorAll('.strip-fly').length, over: document.documentElement.scrollWidth - innerWidth }; });
const at = (p, s) => p.$eval(`.strip a[href="#story-${s}"] img`, (e) => { const b = e.getBoundingClientRect(); return [Math.min(b.left + b.width / 2, innerWidth - 40), b.top + Math.min(b.height / 2, 120)]; });
const slow = async (p) => { const c = await p.createCDPSession(); await c.send('Animation.enable'); await c.send('Animation.setPlaybackRate', { playbackRate: .1 }); return c; };

export default async () => {
  // the pictures: work out to every edge. The site's blue doesn't run along the edges (a blue button may reach them: a line 1px wide all round would be 3,900), and it's hardly anywhere else (the pen is blue too, so it's looked for without the pen)
  { const p = await mk(); await p.goto(B + '/?still=1', { waitUntil: 'networkidle0' });
    for (const l of ['en', 'ko']) for (const s of ['palette', 'the-sheet', 'redesign-skill', 'data-model', 'sola']) {
      const r = await p.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data; let edge = 0, all = 0; for (let n = 0; n < d.length; n += 4) { if (Math.abs(d[n]) > 45 || Math.abs(d[n + 1] - 120) > 45 || Math.abs(d[n + 2] - 191) > 45) continue; const q = n / 4, X = q % c.width, Y = (q - X) / c.width; all++; if (Math.min(X, Y, c.width - 1 - X, c.height - 1 - Y) < 40) edge++; }
        return { size: [c.width, c.height].join(), edge, share: +(all / (c.width * c.height)).toFixed(4) }; }, `/strip/${s}${NOTED[s] ? '-bare' : ''}-${l}.webp`);
      ok(`strip ${s} ${l}: no blue around the picture`, r.size === '1200,750' && r.edge < 1500 && r.share < .03, JSON.stringify(r));
    }
    const css = await p.evaluate(() => [...document.querySelectorAll('.strip-pic')].map((i) => { const c = getComputedStyle(i), l = getComputedStyle(i, '::after'); return [c.borderTopWidth, l.boxShadow, c.backgroundColor, c.borderRadius].join(' '); }));
    ok('strip: no border, a hairline of ink at 6%, on the card gray', css.every((c) => /^0px rgba\(17, 17, 17, 0\.06\) 0px 0px 0px 1px inset rgb\(243, 243, 243\) 20px$/.test(c)), css[0]);

    // the screen is the file the piece shows, only cut and sized: the same cut drawn here is the same picture everywhere the pen didn't go. Four px off and it isn't
    for (const [s, n] of Object.entries(NOTED)) for (const l of ['en', 'ko']) for (const [side, [W, H], end] of [['wide', WIDE, ''], ['phone', PHONE, '-phone']]) {
      const { screen, pen: steps } = n[side], screens = [screen], pen = PEN[`${s}-${l}${end}`], boxes = pen.filter((q) => q.w > 8).map((q) => { const [x0, y, x1] = q.d.match(/[\d.]+/g).map(Number); return [x0, y - q.w / 2, x1, y + q.w / 2]; }), [r, bare] = await p.evaluate(async (screens, pen, boxes, W, H, still, bare) => {
        const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }, a = await load(still), k = a.naturalWidth / W, a_w = a.naturalWidth, a_h = a.naturalHeight, out = [];
        const read = (draw) => { const c = document.createElement('canvas'); c.width = a.naturalWidth; c.height = a.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; draw(g); return g.getImageData(0, 0, c.width, c.height).data; };
        const b = await load(bare), A = read((g) => g.drawImage(a, 0, 0)), P = read((g) => g.drawImage(b, 0, 0)), M = read((g) => { g.scale(k, k); g.lineJoin = 'round'; for (const q of pen) { g.lineWidth = q.w + 4; g.stroke(new Path2D(q.d)); } });
        for (const { src, at: [L, T, w, h], from: [x, y], scale } of screens) {
          const file = await load(src), S = (off) => read((g) => g.drawImage(file, x + off, y, w * scale, h * scale, L * k, T * k, w * k, h * k)), [F, G] = [S(0), S(4)], far = { marked: 0, bare: 0, off: 0 }; let n = 0, under = 0;
          for (let j = Math.ceil((T + 6) * k); j < Math.min(a.naturalHeight, (T + h - 6) * k); j++) for (let i = Math.ceil((L + 6) * k); i < Math.min(a.naturalWidth, (L + w - 6) * k); i++) { const o = 4 * (j * a.naturalWidth + i), d = (p, q) => Math.abs(p[o] - q[o]) + Math.abs(p[o + 1] - q[o + 1]) + Math.abs(p[o + 2] - q[o + 2]) > 90;
            n++; if (d(P, F)) far.bare++; if (d(P, G)) far.off++; if (M[o + 3]) under++; else if (d(A, F)) far.marked++; }
          out.push({ n, under: +(under / n).toFixed(3), marked: +(far.marked / n).toFixed(5), bare: +(far.bare / n).toFixed(5), off: +(far.off / n).toFixed(5) });
        }
        // under the words, in the picture without the pen: the share of pixels that aren't the ground they stand on. A cell's thin line may be there, a word or a button may not
        const under = boxes.map(([a, b, c, d]) => { const all = []; for (let j = Math.ceil(b * k); j < Math.min(a_h, d * k); j++) for (let i = Math.ceil(a * k); i < Math.min(a_w, c * k); i++) { const o = 4 * (j * a_w + i); all.push(P[o] + P[o + 1] + P[o + 2]); } const mid = [...all].sort((x, y) => x - y)[all.length >> 1]; return +(all.filter((x) => Math.abs(x - mid) > 90).length / all.length).toFixed(3); });
        return [out, under]; }, screens.map((x) => ({ src: fileOf(x.file, l), at: x.at, from: x.from, scale: x.scale })), pen, boxes, W, H, `/strip/${s}-${l}${end}.webp`, `/strip/${s}-bare-${l}${end}.webp`);
      ok(`strip ${s} ${l} ${side}: the screen is its file, untouched outside the pen`, r.length === screens.length && r.every((x) => x.n > 20000 && x.under < .2 && x.marked < .01 && x.bare < .01 && x.off > .01 && x.off > 5 * x.bare), JSON.stringify(r));
      // the words: 8 at most to a note, as big as the pen writes, on nothing the screen says. And every stroke is whole, off the picture's edges
      const says = steps.filter((x) => x.say), at = pen.flatMap((q) => (q.w > 8 ? [] : q.d.match(/-?[\d.]+ -?[\d.]+/g).map((x) => x.split(' ').map(Number))));
      ok(`strip ${s} ${l} ${side}: notes of 8 words at most, over nothing on the screen`, says.every((x) => pick(x.size, l) >= 16 && pick(x.say, l).join(' ').split(' ').length <= 8) && boxes.length === says.flatMap((x) => pick(x.say, l)).length && bare.every((x) => x < .02), JSON.stringify(bare));
      ok(`strip ${s} ${l} ${side}: no mark or word is cut off at an edge`, at.every(([x, y]) => x >= 2 && y >= 2 && x <= W - 2 && y <= H - 2) && boxes.every(([a, b, c, d]) => a >= 0 && b >= 0 && c <= W && d <= H), JSON.stringify([at.map((x) => x[0]), at.map((x) => x[1])].map((x) => [Math.min(...x), Math.max(...x)])));
    }
    await p.close(); }
  for (const [L, l] of [['', 'en'], ['/ko', 'ko']]) for (const w of [1440, 390]) { const p = await mk({ w, mobile: w < 768 }); await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' });
    const got = await p.$$eval('.strip a', (as) => as.map((a) => { const i = a.querySelector('img'); return { id: a.hash.slice(7), alt: i.alt, src: new URL(i.currentSrc || i.src).pathname }; }));
    ok(`strip ${w} ${l}: a screen's alt says all the pen says, and a phone gets its own cut`, got.every((g) => NOTED[g.id] ? NOTED[g.id].wide.pen.every((x) => !x.say || g.alt.includes(pick(x.say, l).join(' '))) && g.src === `/strip/${g.id}-${l}${w < 768 ? '-phone' : ''}.webp` : g.alt === ''), JSON.stringify(got));
    await p.close(); }

  // a piece's share card: drawn from what noted.ts says now (og.mjs leaves a sum of it), with notes big enough for a chat preview
  for (const [s, n] of Object.entries(NOTED)) for (const l of ['en', 'ko']) {
    const small = n.card.pen.filter((q) => q.say && pick(q.size, l) < 43), sum = createHash('sha1').update(`<div class="noted" data-on="blue">${noted(n.card, l, CARD)}</div>`).digest('hex');
    ok(`share card ${s} ${l}: drawn from noted.ts as it is now, its notes 43px or more`, !small.length && CARDS[`/og/${l === 'ko' ? 'ko/' : ''}${s}.jpg`].pen === sum, JSON.stringify(small));
  }
  // a click: the page jumps at once, the copy starts on the picture and ends on its figure, then it's gone
  for (const [w, h, mobile] of [[1440, 900, false], [820, 1180, false], [390, 844, true]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h, mobile });
    for (const s of ['palette', 'the-sheet', 'redesign-skill', 'data-model', 'sola']) {
      await p.goto(B + L + '/', { waitUntil: 'networkidle0' }); await sleep(600);
      await p.evaluate((s) => { const u = document.querySelector('.strip ul'), l = document.querySelector(`.strip a[href="#story-${s}"]`).parentElement; u.scrollTo({ left: l.offsetLeft - u.firstElementChild.offsetLeft, behavior: 'instant' }); }, s); await sleep(250);
      const c = await slow(p), xy = await at(p, s); if (!mobile) { await p.mouse.move(...xy); await sleep(100); }
      const was = await p.$eval(`.strip a[href="#story-${s}"] img`, (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width]; });
      await (mobile ? p.touchscreen.tap(...xy) : p.mouse.click(...xy)); await sleep(150);
      const r = await p.evaluate((s) => { const im = document.querySelector('.strip-fly > .strip-pic'), top = document.querySelector(`#story-${s} h3`).getBoundingClientRect().top, base = { hash: location.hash, top: Math.round(top), over: document.documentElement.scrollWidth - innerWidth };
        if (!im) return base; const a = im.getAnimations()[0]; a.pause(); const b = (t) => { a.currentTime = t; const r = im.getBoundingClientRect(); return [r.left, r.top, r.width]; }, from = b(0), to = b(a.effect.getTiming().duration), c = getComputedStyle(im).clipPath.match(/inset\(([^)]*?)(?: round|\))/)[1].split(' ').map(parseFloat); to[0] += c[3] ?? c[1] ?? c[0]; to[1] += c[0]; a.play(); // what shows of it: its margin is cut off at the figure's edge
       
        const f = [...document.querySelectorAll(`#story-${s} .pbody :is(img, svg, figure)`)].map((e) => e.getBoundingClientRect()).filter((x) => x.width).map((x) => [x.left, x.top, x.right, x.bottom]);
        return { ...base, from, to, on: f.some((x) => to[0] >= x[0] - 1 && to[1] >= x[1] - 1 && to[0] < x[2] && to[1] < x[3]) }; }, s);
      const near = r.from && r.from.every((v, i) => Math.abs(v - was[i]) < 18);
      ok(`strip ${w} ${L || 'en'} ${s}: the picture leaves from its place in the row and lands on its story's figure; the page has already jumped and is no wider`, r.hash === '#story-' + s && r.top >= 0 && r.top < 160 && near && r.on && r.over <= 0, JSON.stringify({ was, ...r }));
      await c.send('Animation.setPlaybackRate', { playbackRate: 1 }); await sleep(900);
      ok(`strip ${w} ${L || 'en'} ${s}: and then only the page is left`, (await row(p)).fly === 0);
      await c.detach();
    }
    await p.close();
  }

  // halfway: scrolling carries on, a second picture replaces the first, and leaving the page leaves nothing behind
  { const p = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(600); const c = await slow(p);
    await p.mouse.click(...await at(p, 'palette')); await sleep(300);
    const a = await row(p); await p.mouse.move(700, 400); await p.mouse.wheel({ deltaY: 300 }); await sleep(400); const b = await row(p);
    ok('strip: you can scroll while a picture is on its way', a.fly === 1 && b.y > a.y + 200, JSON.stringify([a.y, b.y, a.fly]));
    await p.evaluate(() => { scrollTo({ top: 0, behavior: 'instant' }); }); await sleep(200); await p.mouse.click(...await at(p, 'the-sheet')); await sleep(300); const d = await row(p);
    ok('strip: the next click sends the next picture, and there is only ever one', d.fly === 1 && d.hash === '#story-the-sheet', JSON.stringify(d));
    await p.evaluate(() => document.querySelector('.snav .links a[href="/work/"]').click()); await c.send('Animation.setPlaybackRate', { playbackRate: 1 }); await sleep(1200);
    ok('strip: gone after a page change', p.url().endsWith('/work/') && (await row(p).catch(() => null)) === null && await p.evaluate(() => !document.querySelector('.strip-fly')));
    await p.goBack(); await sleep(1200); const e = await p.evaluate(() => ({ been: document.documentElement.classList.contains('been'), moving: document.querySelector('.strip li').getAnimations().length }));
    ok('strip: back on the home, the row is simply there', e.been && !e.moving, JSON.stringify(e));
    await p.close(); }

  // the mouse: a drag moves the row, stops on a picture and opens nothing; a press that hardly moves is still a click
  { const p = await mk(); await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(600);
    const [, y] = await at(p, 'palette'), r0 = await p.$$eval('.strip li:not([aria-hidden])', (l) => l.map((e) => Math.round(e.getBoundingClientRect().width)));
    await p.mouse.move(1000, y); await p.mouse.down(); await p.mouse.move(700, y, { steps: 10 }); const mid = await row(p); await p.mouse.up(); await sleep(2200); const z = await row(p);
    ok('strip: a drag takes the row along and it comes to rest on a picture', mid.cls === 'held' && Math.abs(mid.x - 300) < 12 && z.x > 300 && z.stops.some((s) => Math.abs(s - z.x) <= 1.5) && z.cls === '', JSON.stringify([mid.x, z]));
    ok('strip: a drag is not a click', z.hash === '' && z.y === 0 && z.fly === 0, JSON.stringify(z));
    await p.mouse.move(400, y); await p.mouse.down(); await p.mouse.move(900, y, { steps: 5 }); await p.mouse.up(); await sleep(60); await p.mouse.down(); await p.mouse.up(); await sleep(300); const k = await row(p);
    ok('strip: pressing the row while it glides only stops it', k.hash === '' && k.cls === '', JSON.stringify(k));
    await sleep(500); const [cx, cy] = await p.$$eval('.strip-pic picture img', (l) => { const b = l.map((e) => e.getBoundingClientRect()).find((b) => b.left >= 0 && b.right < innerWidth); return [b.left + 100, b.top + 60]; });
    await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 3, cy); await p.mouse.up(); await sleep(400);
    ok('strip: a press that moves 3px is still a click', /^#story-/.test((await row(p)).hash));
    ok('strip: five pictures of one size', r0.length === 5 && new Set(r0).size === 1, r0.join());
    await p.close(); }

  // pointing at a picture: it comes closer inside its gap, and no box moves (headless Chrome has no mouse unless it's told so)
  { const b = await launch('--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'), p = await mk({ ctx: b });
    await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(600); await p.mouse.move(700, await p.$eval('.strip ul', (u) => u.getBoundingClientRect().top + 3)); await sleep(400); // over the pictures: the row stands still
    const boxes = () => p.$$eval('.strip :is(li, a, span), .under-strip', (l) => l.map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round).join(); }).join('|')), im = () => p.$$eval('.strip-pic picture img', (l) => l.map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.right, b.width]; }));
    const b0 = await boxes(), i0 = await im(); await p.mouse.move(...await at(p, 'the-sheet')); await sleep(500); const i1 = await im();
    ok('strip: pointing at a picture brings only that one closer, clear of its neighbors, and moves no box', b0 === await boxes() && i1[1][2] > i0[1][2] * 1.02 && i1[1][2] < i0[1][2] * 1.04 && i1[0].join() === i0[0].join() && i1[2].join() === i0[2].join() && i1[1][0] > i1[0][1] + 8 && i1[1][1] < i1[2][0] - 8, JSON.stringify([i0, i1, await p.evaluate(() => ['(hover:hover)', '(pointer:fine)'].map((q) => matchMedia(q).matches).concat(document.querySelectorAll('.strip a:hover').length, document.documentElement.className))]));
    await b.close(); }

  // reduced motion and ?still=1: the same jump and the same drag, and nothing travels; the keyboard gets the plain jump too
  for (const [name, o, q] of [['reduced motion', { reduced: true }, '/'], ['?still=1', {}, '/?still=1'], ['keyboard', {}, '/']]) {
    const p = await mk(o); await p.goto(B + q, { waitUntil: 'networkidle0' }); if (name === 'keyboard') await sleep(700);
    const n = await p.evaluate(() => { window.__fly = 0; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((e) => { if (e.className === 'strip-fly') window.__fly++; }))).observe(document.body, { childList: true }); return document.querySelector('.strip li:nth-child(3)').getAnimations().length; });
    if (name === 'keyboard') { await p.focus('.strip a'); await p.keyboard.press('Enter'); } else await p.mouse.click(...await at(p, 'palette'));
    await sleep(500); const r = await row(p);
    ok(`strip, ${name}: a plain jump, nothing travels`, r.hash === '#story-palette' && (await p.evaluate(() => window.__fly)) === 0 && n === 0, JSON.stringify(r));
    if (name === 'reduced motion') { await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); const [, y] = await at(p, 'palette'); await p.mouse.move(1000, y); await p.mouse.down(); await p.mouse.move(600, y, { steps: 6 }); await p.mouse.up(); await sleep(150); const z = await row(p);
      ok('strip, reduced motion: a drag goes straight to a picture, and pointing changes no size', z.x > 0 && z.stops.some((s) => Math.abs(s - z.x) <= 1.5) && z.cls === '' && await p.$$eval('.strip-pic picture img', (l) => new Set(l.map((e) => Math.round(e.getBoundingClientRect().width))).size === 1), JSON.stringify(z)); }
    await p.close();
  }

  // the entrance: once, the first picture doesn't move, and it costs no layout shift
  { const p = await mk(); await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' });
    const m = await p.$$eval('.strip li', (l) => l.map((e) => e.getAnimations().map((a) => { a.pause(); a.currentTime = 0; const x = new DOMMatrix(getComputedStyle(e).transform).e; a.play(); return x; })[0] ?? 0));
    await sleep(1500); const cls = await p.evaluate(() => window.__cls);
    ok('strip: on the first page the row closes up toward the first picture, with no layout shift', m[0] === 0 && m[1] === 48 && m[2] === 96 && cls < .02, JSON.stringify([m, cls]));
    await p.close(); }
};
