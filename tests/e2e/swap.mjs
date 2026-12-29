import fs from 'node:fs';
import { B, ROOT, sleep, ok, mk } from '../helpers.mjs';

// Korean captures in English (2026-12-26): one switch under each, all of them together, only the words change, nothing moves
export default async () => {
  const crypto = await import('node:crypto'), of = (f) => JSON.parse(fs.readFileSync(ROOT + 'scripts/' + f, 'utf8')), spec = of('translate-shots.json'), lock = of('translate-shots.lock.json');
  const sha = (x) => crypto.createHash('sha256').update(x).digest('hex').slice(0, 16);
  // every picture that has a translation, with its figure's one switch. A picture its figure already shows nearly full size (own pixels under
  // 1.2 times) has no link, and keeps the file it would open (hand.ts, offer): `offered` is that rule, held both ways
  const state = (p) => p.evaluate(async () => { const o = [];
    for (const s of document.querySelectorAll('.swap')) { const f = s.closest('figure'), l = s.querySelector('a'), n = s.querySelector('.sw-note');
      for (const a of f.querySelectorAll('a.zoom')) { const i = a.querySelector('img'), c = a.querySelector('source'); i.loading = 'eager'; await new Promise((r) => setTimeout(r, 60)); await i.decode();
        o.push({ shown: new URL(i.currentSrc).pathname.split('/').at(-1), src: i.getAttribute('src'), open: a.getAttribute('href') || a.dataset.file, offered: a.hasAttribute('href') === (innerWidth < 768 || +i.getAttribute('width') >= i.getBoundingClientRect().width * 1.2), other: a.dataset.other, link: l.getAttribute('href'), cut: c?.srcset || '', always: c?.media === 'all', label: l.textContent, note: n.hidden ? '' : n.textContent.trim(), box: [i.getBoundingClientRect().width, i.getBoundingClientRect().height].map(Math.round).join('x'), top: Math.round(i.getBoundingClientRect().top + scrollY), line: Math.round(s.getBoundingClientRect().height) }); } }
    return { o, n: document.querySelectorAll('.swap').length, h: document.documentElement.scrollHeight }; });
  const stem = (x) => x.other.replace(/(-en)?\.\w+$/, '');
  for (const [w, h, mobile] of [[1440, 900, false], [820, 1100, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + '/work/the-sheet/?still=1', { waitUntil: 'networkidle0' }); const a = await state(p), phone = w <= 560;
    const en = (x) => x.src === stem(x) + '-en.webp' && x.open === x.src && x.offered && x.other === stem(x) + '.jpg' && /-en(-phone)?\.webp$/.test(x.shown) && (!x.cut || (x.cut === stem(x) + '-en-phone.webp' && /-en-phone/.test(x.shown) === (phone || x.always))) && x.label === 'Show the original' && x.note === 'Words translated.' && x.line < 40;
    const ko = (x) => x.src === stem(x) + '.jpg' && x.open === x.src && x.offered && x.other === stem(x) + '-en.webp' && !/-en/.test(x.shown) && (!x.cut || (x.cut === stem(x) + '-phone.webp' && /-phone/.test(x.shown) === (phone || x.always))) && x.label === 'Show in English' && !x.note && x.line < 40;
    ok(`swap ${w}: three Korean captures in three figures, in English first, each figure saying so with one switch on one line`, a.n === 3 && a.o.length === 3 && a.o.every((x) => en(x) && x.link.endsWith('.jpg')), JSON.stringify(a.o));
    const open = () => p.evaluate(async () => { const a = document.querySelectorAll('.swap')[1].closest('figure').querySelector('a.zoom'); a.click(); const i = document.querySelector('.viewer img'); await i.decode(); const o = { src: new URL(i.src).pathname, nat: i.naturalWidth === +i.getAttribute('width'), cap: document.querySelector('.vcap').textContent }; document.querySelector('.vclose').click(); return o; });
    let v = await open(); await sleep(400);
    ok(`swap ${w}: the viewer opens the English one and says it's translated`, /-en\.webp$/.test(v.src) && v.nat && v.cap.startsWith('Words translated. '), JSON.stringify(v));
    await p.evaluate(() => document.querySelectorAll('.swap a')[1].scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200);
    const y0 = await p.evaluate(() => scrollY), b1 = (await p.$$('.swap a'))[1]; if (mobile) await b1.tap(); else await b1.click(); await sleep(700); const y1 = await p.evaluate(() => scrollY), b = await state(p);
    ok(`swap ${w}: one press brings all three originals back, the figure, its cut and what opens`, b.o.length === 3 && b.o.every((x) => ko(x) && x.link.endsWith('-en.webp')), JSON.stringify(b.o));
    ok(`swap ${w}: nothing moves`, y0 === y1 && a.h === b.h && b.o.every((x, i) => x.box === a.o[i].box && x.top === a.o[i].top), JSON.stringify([a.h, b.h, y0, y1, a.o.map((x) => x.top + ' ' + x.box), b.o.map((x) => x.top + ' ' + x.box)]));
    v = await open(); ok(`swap ${w}: the viewer opens the original, and doesn't call it translated`, /\.jpg$/.test(v.src) && v.nat && !/translated/.test(v.cap), JSON.stringify(v));
    await sleep(400); // the viewer hands focus back to its picture first
    await p.evaluate(() => document.querySelectorAll('.swap a')[2].focus()); await p.keyboard.press('Space'); await sleep(700); const c = await state(p);
    ok(`swap ${w}: Space on another one brings the English back, focus stays`, JSON.stringify(c.o) === JSON.stringify(a.o) && await p.evaluate(() => document.activeElement === document.querySelectorAll('.swap a')[2]), JSON.stringify(c.o));
    await p.close();
  }
  // the color essay (2026-12-27): its seven Korean screens too, also the ones too small to open, which switch where they stand
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) { const p = await mk({ w, h, mobile }); await p.goto(B + '/work/palette/?still=1', { waitUntil: 'networkidle0' });
    const see = () => p.evaluate(async () => { const o = []; for (const s of document.querySelectorAll('.swap')) for (const i of s.closest('figure').querySelectorAll('img[data-other], a[data-other] img')) { i.loading = 'eager'; await new Promise((r) => setTimeout(r, 80)); await i.decode(); o.push({ s: i.getAttribute('src'), now: new URL(i.currentSrc).pathname, set: i.srcset, open: i.closest('a.zoom')?.getAttribute('href') || '', nat: i.naturalWidth, box: [i.offsetWidth, i.offsetHeight].join(), says: [...s.children].filter((e) => !e.hidden).map((e) => e.textContent.trim()).join(' ') }); } return { n: document.querySelectorAll('.swap').length, o, h: document.documentElement.scrollHeight }; });
    const a = await see(); await p.evaluate(() => document.querySelector('.swap a').click()); const b = await see(); await p.evaluate(() => document.querySelectorAll('.swap a')[2].click()); const c = await see(), is = (x, en) => [x.s, x.now, ...(x.open ? [x.open] : [])].every((f) => /-en(-1200|-phone)?\.webp$/.test(f) === en) && (!x.set || (x.set.split(',').every((f) => /-en[-.]/.test(f) === en))) && x.nat > 0;
    ok(`swap palette ${w}: seven screens in four figures, English first, one press for the originals and another back, nothing moves`, a.n === 4 && a.o.length === 7 && a.o.every((x) => is(x, true) && x.says.startsWith('Words translated.')) && b.o.every((x, i) => is(x, false) && x.box === a.o[i].box && x.says === 'Show in English') && a.h === b.h && JSON.stringify(c) === JSON.stringify(a), JSON.stringify([a, b])); await p.close(); }
  // the case study (2026-12-29): Studio's three layouts and the Store's two pairs. The chosen layout is as wide as the two over it; a pair starts on one line; a phone gets cuts, one under the other
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [820, 1180, true], [390, 844, true], [320, 640, true]]) { const p = await mk({ w, h, mobile }); await p.goto(B + L + '/work/baze/?still=1', { waitUntil: 'networkidle0' });
    const see = () => p.evaluate(async () => { const o = []; for (const i of document.querySelectorAll('.case .screens a.zoom img')) { i.loading = 'eager'; await new Promise((r) => setTimeout(r, 60)); await i.decode(); const b = i.getBoundingClientRect(), q = new Image(); q.src = i.currentSrc; await q.decode();
        o.push({ now: new URL(i.currentSrc).pathname.split('/').at(-1), open: i.closest('a').getAttribute('href') || i.closest('a').dataset.file, offered: i.closest('a').hasAttribute('href') === (innerWidth < 768 || +i.getAttribute('width') >= i.getBoundingClientRect().width * 1.2), w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top + scrollY), left: Math.round(b.left), nat: q.naturalWidth, name: i.closest('.screens > div').querySelector('.ba-l').textContent.length }); }
      return { o, n: document.querySelectorAll('.case .swap').length, h: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth - innerWidth }; });
    const a = await see(), [s1, s2, s3, ...st] = a.o, pair = (x, y) => x.w === y.w && x.h === y.h && (w > 640 ? x.top === y.top && y.left > x.left + x.w : y.top > x.top + x.h && y.left === x.left), en = (x) => /-en(-phone)?\.webp$/.test(x.now) && /-en\.webp$/.test(x.open);
    ok(`swap baze ${w} ${L || '/en'}: seven screens, pairs level, the chosen one below and ${w > 640 ? 'as wide as both' : 'as big'}, none past its own pixels, in the page's language${mobile && w < 560 ? ', cut for the phone' : ''}`, a.o.length === 7 && a.over <= 0 && pair(s1, s2) && pair(st[0], st[1]) && pair(st[2], st[3]) && s3.top > s2.top + s2.h && s3.left === s1.left && (w > 640 ? s3.w >= 2 * s1.w : s3.w === s1.w) && a.o.every((x) => x.w <= x.nat && x.offered && x.name > 8 && en(x) === !L && /-phone/.test(x.now) === (w <= 560)) && a.n === (L ? 0 : 2), JSON.stringify(a));
    if (!L) { await p.evaluate(() => document.querySelector('.case .swap a').click()); const b = await see(); ok(`swap baze ${w}: one press brings back all seven originals, nothing moves`, b.h === a.h && b.o.every((x, i) => !/-en/.test(x.now + x.open) && x.w === a.o[i].w && x.top === a.o[i].top), JSON.stringify(b)); }
    await p.close(); }
  const p = await mk({ w: 1440, h: 900 });
  await p.goto(B + '/ko/work/the-sheet/', { waitUntil: 'load' }); ok('swap: the Korean page has none', await p.evaluate(() => !document.querySelector('.swap')));
  await p.goto(B + '/ko/work/palette/', { waitUntil: 'load' }); ok('swap: nor does the Korean color essay', await p.evaluate(() => !document.querySelector('.swap') && !/-en\.webp/.test(document.querySelector('main').innerHTML)));
  for (const [name, s] of Object.entries(spec)) { // the files were drawn from these words; outside the listed boxes the two are the same picture, inside each they differ
    const en = ROOT + 'public/' + s.file.replace(/\.\w+$/, '-en'), l = lock[name], is = [l.words === sha(JSON.stringify(s)), l.all === sha(fs.readFileSync(en + '.webp')), !s.phone || l.phone === sha(fs.readFileSync(en + '-phone.webp')), !s.small || l.small === sha(fs.readFileSync(`${en}-${s.small}.webp`))];
    ok(`swap ${name}: the English files are as new as their words (node scripts/translate-shots.mjs)`, is.every(Boolean), is.join());
    const r = await p.evaluate(async (file, boxes) => { const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
      const a = await load('/' + file), b = await load('/' + file.replace(/\.\w+$/, '-en.webp')), W = a.width, H = a.height, inBox = new Uint8Array(W * H);
      for (const q of boxes) { const [x, y, w, h] = q[0] === 'tag' ? q.slice(1) : q; for (let j = Math.max(0, y - 2); j < Math.min(H, y + h + 2); j++) inBox.fill(1, j * W + Math.max(0, x - 2), j * W + Math.min(W, x + w + 2)); }
      const far = (k) => Math.abs(a.data[k * 4] - b.data[k * 4]) + Math.abs(a.data[k * 4 + 1] - b.data[k * 4 + 1]) + Math.abs(a.data[k * 4 + 2] - b.data[k * 4 + 2]) > 60;
      const kept = b.width !== W ? ['size'] : boxes.map((q) => (q[0] === 'tag' ? q.slice(1) : q)).filter(([x, y, w, h]) => { let n = 0; for (let j = y; j < Math.min(H, y + h); j++) for (let i = x; i < Math.min(W, x + w); i++) if (far(j * W + i)) n++; return n < 12; }).map((q) => q[4]);
      let off = 0; if (b.width === W && b.height === H) for (let k = 0; k < W * H; k++) if (!inBox[k] && Math.abs(a.data[k * 4] - b.data[k * 4]) + Math.abs(a.data[k * 4 + 1] - b.data[k * 4 + 1]) + Math.abs(a.data[k * 4 + 2] - b.data[k * 4 + 2]) > 150) off++;
      return { same: b.width === W && b.height === H, off, kept }; }, s.file, s.boxes);
    ok(`swap ${name}: outside the translated words the picture is the original, and every box is translated`, r.same && r.off < 60 && !r.kept.length, JSON.stringify(r)); }
  await p.close();
};
