import { B, ok, setPhase, mk } from '../helpers.mjs';

// The colors a piece is about (2026-12-25): one strip with no gaps, each with its name and the hex it's painted in; and the send
// arrow on coral, whose ratios are the ones its own two colors give
const strip = async () => {
  const PAINTS = { '': '2023 mint #45EC88,Console dark #343543,FactChat blue #1751D0,Violet secondary #9117D0,Cream #F5EDE0,Ink #252525,Coral #FF8680,Coral, strong #DA483E,Link #48607A',
    '/ko': '2023년 민트 #45EC88,콘솔 배경색 #343543,팩트챗 파랑 #1751D0,보라 보조 색상 #9117D0,크림 #F5EDE0,먹색 #252525,코랄 #FF8680,진한 코랄 #DA483E,링크 #48607A' };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [600, 900, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/palette/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => {
      await document.fonts.ready; const bad = [], hex = (c) => '#' + c.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('').toUpperCase();
      const words = (e) => { const k = document.createTreeWalker(e, 4), o = []; while (k.nextNode()) { const r = document.createRange(); r.selectNodeContents(k.currentNode); o.push(...r.getClientRects()); } return o.filter((x) => x.width > 1); }, col = (e) => e.closest('.prose').getBoundingClientRect();
      const strips = [...document.querySelectorAll('.paints')].map((f) => { const F = f.getBoundingClientRect(), row = innerWidth < 768;
        const li = [...f.querySelectorAll('li')].map((e) => { const b = e.getBoundingClientRect(), c = getComputedStyle(e, '::before'), t = words(e); return { say: e.textContent.trim(), paint: hex(c.backgroundColor), l: b.left, t: b.top, r: b.left + parseFloat(c.width), b: b.top + parseFloat(c.height), tl: Math.min(...t.map((x) => x.left)), tr: Math.max(...t.map((x) => x.right)), tb: Math.max(...t.map((x) => x.bottom)), tt: Math.min(...t.map((x) => x.top)), lines: new Set(t.map((x) => Math.round(x.bottom))).size, box: b }; });
        li.forEach((x, i) => { const n = li[i + 1]; if (!x.say.endsWith(x.paint)) bad.push(`${x.say} painted ${x.paint}`); if (x.lines > 2) bad.push(`${x.say} wraps`);
          if (n && (row ? x.b < n.t - .1 : x.r < n.l - .1)) bad.push(`white after ${x.say}`); if (n && !row && x.tr > n.tl - 4) bad.push(`${x.say} runs into the next name`);
          if (row ? x.tl < x.r + 8 || x.tr > F.right + 1 || x.tt < x.t || x.tb > x.b : x.tt < x.b || x.tr > F.right + 1) bad.push(`${x.say} not ${row ? 'beside' : 'under'} its color`); });
        return { n: li.length, say: li.map((x) => x.say).join(), cap: words(f.querySelector('figcaption')).length > 0, area: Math.round(Math.min(...li.map((x) => (x.r - x.l) * (x.b - x.t)))), wide: Math.abs(F.left - f.previousElementSibling.getBoundingClientRect().left) <= 1 && F.right <= col(f).right + 1 && (row || Math.abs(li.at(-1).r - F.right) <= 1) }; });
      const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
      const sends = await Promise.all([...document.querySelectorAll('.send')].map(async (s) => { const f = s.querySelector('p'), i = [...f.querySelectorAll('i')], P = f.getBoundingClientRect(), a = hex(getComputedStyle(i[0]).backgroundColor), g = hex(getComputedStyle(f).backgroundColor), [x, y] = [lum(a), lum(g)].sort((q, r) => r - q);
        const im = new Image(); im.src = getComputedStyle(i[1]).maskImage.replace(/^url\("|"\)$/g, '').replace(/\\"/g, '"'); await im.decode().catch(() => 0);
        return { a, g, said: s.querySelector('b').textContent, label: s.lastChild.textContent.trim(), drawn: im.naturalWidth > 0, is: ((x + .05) / (y + .05)).toFixed(2) + ':1', sizes: i.map((e) => Math.round(e.getBoundingClientRect().width)), in: i.every((e) => { const b = e.getBoundingClientRect(); return b.left > P.left + 8 && b.right < P.right - 8 && b.top > P.top + 8 && b.bottom < P.bottom - 8; }), top: P.top }; }));
      const drained = []; for (const e of document.querySelectorAll('.drained li')) { const px = []; for (const i of e.querySelectorAll('img')) { i.loading = 'eager'; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const b = i.getBoundingClientRect(); px.push({ d: x.getImageData(0, 0, c.width, c.height).data, w: b.width, l: b.left, t: b.top, b: b.bottom, r: b.right, nat: c.width / c.height, alt: i.alt.length }); }
        // how colorful each one is at most, and how far apart the two are in brightness on average (the same crop, or not)
        const [a, g] = px, sat = (d) => { let m = 0; for (let k = 0; k < d.length; k += 4) m = Math.max(m, Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2])); return m; }, Y = (d, k) => .299 * d[k] + .587 * d[k + 1] + .114 * d[k + 2];
        let off = 0; for (let k = 0; k < a.d.length; k += 4) off += Math.abs(Y(a.d, k) - Y(g.d, k)); const t = words(e.querySelector('p')), fit = (i) => Math.abs(i.nat - i.w / (i.b - i.t)) < .05;
        drained.push({ n: px.length, color: sat(a.d), gray: sat(g.d), off: off / (a.d.length / 4), l: a.l, t: a.t, r: a.r, under: g.t > a.b && g.l === a.l && g.w === a.w, fit: fit(a) && fit(g), alt: a.alt > 20 && g.alt > 20, text: Math.min(...t.map((x) => x.top)) > g.b && Math.max(...t.map((x) => x.right)) <= g.r + 1, end: Math.max(...t.map((x) => x.bottom)) }); }
      return { bad, strips, sends, drained, slots: [...document.querySelectorAll('.slot')].some((e) => /send button/.test(e.textContent)), over: document.documentElement.scrollWidth - innerWidth };
    });
    ok(`paints ${w} ${L || '/en'}: two strips, each color big, next to the next one, with its own hex and name`, m.strips.map((s) => s.say).join() === PAINTS[L] && m.strips.every((s) => s.cap) && m.strips.every((s) => s.area >= 8000 && s.wide) && !m.bad.length && m.over <= 0, JSON.stringify([m.bad, m.strips, m.over]));
    ok(`paints ${w} ${L || '/en'}: the arrow on the same coral in white and in ink, large and at 24px, with the ratio those two colors give`, m.sends.map((s) => s.a + s.g).join() === '#FFFFFF#FF8680,#252525#FF8680' && m.sends.every((s) => s.said === s.is && s.sizes[1] === 24 && s.sizes[0] >= 64 && s.in && s.drawn) && m.sends.map((s) => s.label).join(' | ') === (L ? '흰 화살표, 3:1 미만 | 먹색 화살표, 3:1 이상' : 'White arrow, below 3:1 | Ink arrow, above 3:1') && m.sends[0].top === m.sends[1].top && !m.slots, JSON.stringify(m.sends));
    const [f, z] = m.drained;
    ok(`paints ${w} ${L || '/en'}: two crops, each in color with the same crop in gray under it, side by side from 1024, stacked below it at no more than their own size`, m.drained.length === 2 && m.drained.every((x) => x.n === 2 && x.color > 60 && x.gray <= 6 && x.off < 3 && x.under && x.fit && x.alt && x.text) && (w >= 1024 ? f.t === z.t && z.l > f.r : f.l === z.l && z.t > f.end && f.r - f.l <= 476.5), JSON.stringify(m.drained));
    await p.close();
  }
};

// One color, the whole page (2026-12-26): a choice in the color piece changes the real menu button, links, notes and footer, and the parts shown under it
const tint = async () => {
  setPhase('tint');
  const WANT = [['site', 'rgb(0, 120, 191)'], ['factchat', 'rgb(23, 81, 208)'], ['violet', 'rgb(145, 23, 208)'], ['ink', 'rgb(17, 17, 17)']];
  const paint = () => { const g = (q, k) => { const e = document.querySelector(q); return e ? getComputedStyle(e)[k] : 'none'; };
    return { real: [g('.snav .action', 'backgroundColor'), g('.site-foot', 'backgroundColor'), g('.pend .acts a', 'color')], shown: [g('.tp-nav i', 'backgroundColor'), g('.tp-links u', 'color'), g('.tp-foot', 'backgroundColor')] }; };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const tag = `tint ${w} ${L || '/en'}`, p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/palette/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready; const f = document.querySelector('.tint'), P = f.querySelector('.tint-page').getBoundingClientRect(), bad = [];
      const walk = document.createTreeWalker(f, 4); while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || e.closest('.sr-only') || getComputedStyle(e).display === 'none') continue; const r = document.createRange(); r.selectNodeContents(walk.currentNode); const inPage = e.closest('.tint-page');
        for (const b of r.getClientRects()) if (b.right > (inPage ? P.right - 8 : f.getBoundingClientRect().right + 1) || b.left < (inPage ? P.left + 8 : f.getBoundingClientRect().left - 1)) bad.push(walk.currentNode.data); if (parseFloat(getComputedStyle(e).fontSize) < 14) bad.push('small ' + walk.currentNode.data); }
      const labels = [...f.querySelectorAll('label')].map((e) => { const b = e.getBoundingClientRect(); return { h: b.height, t: b.top, l: b.left, r: b.right, b: b.bottom, one: b.height < 46 && e.querySelector('.chip').getBoundingClientRect().width === 32, c: getComputedStyle(e.querySelector('.chip')).backgroundColor }; });
      return { bad, labels, legend: f.querySelector('legend').textContent.length > 3, hidden: f.querySelector('.tint-page').getAttribute('aria-hidden') === 'true' && !f.querySelector('.tint-page :is(a, button, input, [tabindex])'), over: document.documentElement.scrollWidth - innerWidth, slot: [...document.querySelectorAll('.slot')].some((e) => /tenant theming/.test(e.textContent)) }; });
    ok(`${tag}: four choices, each a finger tall, in their own colors, clear of each other`, m.legend && m.labels.map((x) => x.c).join('|') === WANT.map((x) => x[1]).join('|') && new Set(m.labels.map((x) => Math.round(x.t))).size === (w >= 768 ? 1 : 2) && m.labels.every((x, i) => x.h >= 44 && x.one && m.labels.every((y, j) => i === j || x.r <= y.l || y.r <= x.l || x.b <= y.t || y.b <= x.t)), JSON.stringify(m.labels));
    ok(`${tag}: the parts under it fit their frame, 14px or more, and are a picture to a screen reader`, !m.bad.length && m.hidden && m.over <= 0 && !m.slot, JSON.stringify([m.bad, m.hidden, m.over, m.slot]));
    const size = () => p.evaluate(() => [document.documentElement.scrollHeight, ...[...document.querySelectorAll('.tint, .tint label')].flatMap((e) => { const b = e.getBoundingClientRect(); return [b.left, b.width, b.height]; })].map((v) => Math.round(v)).join());
    const left = () => p.evaluate(() => { const o = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('.tint-set')) continue; for (const q of [null, '::before', '::after']) { const c = getComputedStyle(e, q); for (const k of ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor', 'textDecorationColor', 'fill', 'stroke', 'outlineColor']) if (c[k] === 'rgb(0, 120, 191)') o.push(e.tagName + '.' + (e.getAttribute('class') || '') + (q || '') + ' ' + k); } } return o; });
    const before = (await left()).length, seen = [], sizes = new Set(); let blue = [];
    for (const [k] of WANT) { await p.evaluate((k) => document.querySelector(`.tint-${k}`).scrollIntoView({ block: 'center', behavior: 'instant' }), k); await p.click(`.tint-${k}`); await new Promise((r) => setTimeout(r, 260)); seen.push(await p.evaluate(paint)); sizes.add(await size()); if (k !== 'site') blue.push(...await left()); }
    ok(`${tag}: every element that was the site's blue took the choice, none was missed`, before > 20 && !blue.length, JSON.stringify([before, blue.slice(0, 8)]));
    ok(`${tag}: a click recolors the real menu button, links and footer, and the parts, all alike; nothing moves`, seen.every((s, i) => [...s.real, ...s.shown].every((c) => c === WANT[i][1])) && sizes.size === 1, JSON.stringify([seen, [...sizes]]));
    if (w === 1440) {
      await p.focus('.tint-ink input'); await p.keyboard.press('ArrowLeft'); await new Promise((r) => setTimeout(r, 260));
      ok(`${tag}: arrow keys choose too, with a ring around the choice`, (await p.evaluate(paint)).real[0] === WANT[2][1] && await p.evaluate(() => getComputedStyle(document.querySelector('.tint-violet')).outlineStyle === 'solid'));
      await p.emulateMediaType('print'); const pr = await p.evaluate(() => [getComputedStyle(document.querySelector('.tint')).display, getComputedStyle(document.querySelector('.pend .acts a')).color]); await p.emulateMediaType('screen');
      ok(`${tag}: paper keeps the page's own blue and leaves the choice out`, pr[0] === 'none' && pr[1] === WANT[0][1], pr.join());
      await p.evaluate(() => document.querySelector('.snav .links a[href*="about"]').click()); await p.waitForFunction(() => /about/.test(location.pathname) && document.querySelector('.cv')); await new Promise((r) => setTimeout(r, 400));
      ok(`${tag}: the next page is blue again`, await p.evaluate(() => getComputedStyle(document.querySelector('.site-foot')).backgroundColor) === WANT[0][1]);
    }
    await p.close();
  }
};

export default async () => {
  await strip();
  await tint();
};
