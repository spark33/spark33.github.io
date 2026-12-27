import fs from 'node:fs';
import { B, ROOT, sleep, ok, mk } from '../helpers.mjs';

// Korean captures in English (2026-12-26): one switch under each, all of them together, only the words change, nothing moves
export default async () => {
  const crypto = await import('node:crypto'), of = (f) => JSON.parse(fs.readFileSync(ROOT + 'scripts/' + f, 'utf8')), spec = of('translate-shots.json'), lock = of('translate-shots.lock.json');
  const sha = (x) => crypto.createHash('sha256').update(x).digest('hex').slice(0, 16);
  // every picture that has a translation (the project card's figure holds two), with its figure's one switch
  const state = (p) => p.evaluate(async () => { const o = [];
    for (const s of document.querySelectorAll('.swap')) { const f = s.closest('figure'), l = s.querySelector('a'), n = s.querySelector('.sw-note');
      for (const a of f.querySelectorAll('a.zoom')) { const i = a.querySelector('img'), c = a.querySelector('source'); i.loading = 'eager'; await new Promise((r) => setTimeout(r, 60)); await i.decode();
        o.push({ shown: new URL(i.currentSrc).pathname.split('/').at(-1), src: i.getAttribute('src'), open: a.getAttribute('href'), other: a.dataset.other, link: l.getAttribute('href'), cut: c?.srcset || '', always: c?.media === 'all', label: l.textContent, note: n.hidden ? '' : n.textContent.trim(), box: [i.getBoundingClientRect().width, i.getBoundingClientRect().height].map(Math.round).join('x'), top: Math.round(i.getBoundingClientRect().top + scrollY), line: Math.round(s.getBoundingClientRect().height) }); } }
    return { o, n: document.querySelectorAll('.swap').length, h: document.documentElement.scrollHeight }; });
  const stem = (x) => x.other.replace(/(-en)?\.\w+$/, '');
  for (const [w, h, mobile] of [[1440, 900, false], [820, 1100, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + '/writing/the-sheet/?still=1', { waitUntil: 'networkidle0' }); const a = await state(p), phone = w <= 560;
    const en = (x) => x.src === stem(x) + '-en.webp' && x.open === x.src && x.other === stem(x) + '.jpg' && /-en(-phone)?\.webp$/.test(x.shown) && (!x.cut || (x.cut === stem(x) + '-en-phone.webp' && /-en-phone/.test(x.shown) === (phone || x.always))) && x.label === 'Show the original' && x.note === 'Words translated.' && x.line < 40;
    const ko = (x) => x.src === stem(x) + '.jpg' && x.open === x.src && x.other === stem(x) + '-en.webp' && !/-en/.test(x.shown) && (!x.cut || (x.cut === stem(x) + '-phone.webp' && /-phone/.test(x.shown) === (phone || x.always))) && x.label === 'Show in English' && !x.note && x.line < 40;
    ok(`swap ${w}: six Korean captures in five figures, in English first, each figure saying so with one switch on one line`, a.n === 5 && a.o.length === 6 && a.o.every((x) => en(x) && x.link.endsWith('.jpg')), JSON.stringify(a.o));
    const open = () => p.evaluate(async () => { const a = document.querySelectorAll('.swap')[1].closest('figure').querySelector('a.zoom'); a.click(); const i = document.querySelector('.viewer img'); await i.decode(); const o = { src: new URL(i.src).pathname, nat: i.naturalWidth === +i.getAttribute('width'), cap: document.querySelector('.vcap').textContent }; document.querySelector('.vclose').click(); return o; });
    let v = await open(); await sleep(400);
    ok(`swap ${w}: the viewer opens the English one and says it's translated`, /-en\.webp$/.test(v.src) && v.nat && v.cap.startsWith('Words translated. '), JSON.stringify(v));
    await p.evaluate(() => document.querySelectorAll('.swap a')[1].scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200);
    const y0 = await p.evaluate(() => scrollY), b1 = (await p.$$('.swap a'))[1]; if (mobile) await b1.tap(); else await b1.click(); await sleep(700); const y1 = await p.evaluate(() => scrollY), b = await state(p);
    ok(`swap ${w}: one press brings all six originals back, the figure, its cut and what opens`, b.o.length === 6 && b.o.every((x) => ko(x) && x.link.endsWith('-en.webp')), JSON.stringify(b.o));
    ok(`swap ${w}: nothing moves`, y0 === y1 && a.h === b.h && b.o.every((x, i) => x.box === a.o[i].box && x.top === a.o[i].top), JSON.stringify([a.h, b.h, y0, y1, a.o.map((x) => x.top + ' ' + x.box), b.o.map((x) => x.top + ' ' + x.box)]));
    v = await open(); ok(`swap ${w}: the viewer opens the original, and doesn't call it translated`, /\.jpg$/.test(v.src) && v.nat && !/translated/.test(v.cap), JSON.stringify(v));
    await sleep(400); // the viewer hands focus back to its picture first
    await p.evaluate(() => document.querySelectorAll('.swap a')[2].focus()); await p.keyboard.press('Space'); await sleep(700); const c = await state(p);
    ok(`swap ${w}: Space on another one brings the English back, focus stays`, JSON.stringify(c.o) === JSON.stringify(a.o) && await p.evaluate(() => document.activeElement === document.querySelectorAll('.swap a')[2]), JSON.stringify(c.o));
    await p.close();
  }
  // the color essay (2026-12-27): its five Korean screens too, also the ones too small to open, which switch where they stand
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) { const p = await mk({ w, h, mobile }); await p.goto(B + '/writing/palette/?still=1', { waitUntil: 'networkidle0' });
    const see = () => p.evaluate(async () => { const o = []; for (const s of document.querySelectorAll('.swap')) for (const i of s.closest('figure').querySelectorAll('img[data-other], a[data-other] img')) { i.loading = 'eager'; await new Promise((r) => setTimeout(r, 80)); await i.decode(); o.push({ s: i.getAttribute('src'), now: new URL(i.currentSrc).pathname, set: i.srcset, open: i.closest('a.zoom')?.getAttribute('href') || '', nat: i.naturalWidth, box: [i.offsetWidth, i.offsetHeight].join(), says: [...s.children].filter((e) => !e.hidden).map((e) => e.textContent.trim()).join(' ') }); } return { n: document.querySelectorAll('.swap').length, o, h: document.documentElement.scrollHeight }; });
    const a = await see(); await p.evaluate(() => document.querySelector('.swap a').click()); const b = await see(); await p.evaluate(() => document.querySelectorAll('.swap a')[2].click()); const c = await see(), is = (x, en) => [x.s, x.now, ...(x.open ? [x.open] : [])].every((f) => /-en(-1200)?\.webp$/.test(f) === en) && (!x.set || (x.set.split(',').every((f) => /-en[-.]/.test(f) === en))) && x.nat > 0;
    ok(`swap palette ${w}: five screens in three figures, English first, one press for the originals and another back, nothing moves`, a.n === 3 && a.o.length === 5 && a.o.every((x) => is(x, true) && x.says.startsWith('Words translated.')) && b.o.every((x, i) => is(x, false) && x.box === a.o[i].box && x.says === 'Show in English') && a.h === b.h && JSON.stringify(c) === JSON.stringify(a), JSON.stringify([a, b])); await p.close(); }
  const p = await mk({ w: 1440, h: 900 });
  await p.goto(B + '/ko/writing/the-sheet/', { waitUntil: 'load' }); ok('swap: the Korean page has none', await p.evaluate(() => !document.querySelector('.swap')));
  await p.goto(B + '/ko/writing/palette/', { waitUntil: 'load' }); ok('swap: nor does the Korean color essay', await p.evaluate(() => !document.querySelector('.swap') && !/-en\.webp/.test(document.querySelector('main').innerHTML)));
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
  // what the board's capture blurs is blurred in every version of it (2026-12-27): no edge as sharp as a letter's
  for (const [file, x0] of [['timeline.jpg', 0], ['timeline-en.webp', 0], ['timeline-phone.webp', 539], ['timeline-en-phone.webp', 539]]) {
    const top = await p.evaluate(async (file, x0) => { const i = new Image(); i.src = '/writing/the-sheet/' + file; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      return [151, 216, 281, 346, 411, 477, 542].map((y) => { const d = g.getImageData(556 - x0, y + 3, 152, 30).data; let m = 0; for (let k = 4; k < d.length; k += 4) if (k / 4 % 152) m = Math.max(m, Math.abs(d[k] - d[k - 4])); return m; }); }, file, x0);
    ok(`swap ${file}: the blurred cards can't be read, the one over them can`, top[0] > 100 && top.slice(1).every((m) => m < 40), top.join()); }
  await p.close();
};
