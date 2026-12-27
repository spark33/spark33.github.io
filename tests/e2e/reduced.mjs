import { B, LISTED, sleep, ok, mk } from '../helpers.mjs';

// Reduced motion: every mark and sequence shows its end state; things still work
export default async () => {
  const p = await mk({ reduced: true, intro: true });
  await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const sh = await p.evaluate(() => { const ms = [...document.querySelectorAll('[data-pen]')]; return { marks: ms.length, drawn: ms.filter((m) => m.querySelector(':scope > svg.pen path')?.getAttribute('d')?.length > 20).length }; });
  ok('reduced motion: a piece shows its notes and arrows drawn', sh.marks === 2 && sh.drawn === 2, JSON.stringify(sh));
  // what a mark lies next to is still there: the pixels the words fill (or one letter of them), with the mark and without it
  const seen = (shots) => p.evaluate(async (shots) => {
    const px = await Promise.all(shots.map(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }));
    const ink = (a, b) => { const o = []; for (let k = 0; k < a.length; k += 4) if (Math.abs(.3 * (a[k] - b[k]) + .59 * (a[k + 1] - b[k + 1]) + .11 * (a[k + 2] - b[k + 2])) > 60) o.push(k); return o.length; };
    return [ink(px[0], px[1]), ink(px[2], px[3])]; }, shots);
  const shoot = async (clip, hide) => { const o = []; for (const css of ['', hide, '.pen{ visibility:hidden; }', '.pen{ visibility:hidden; }' + hide]) { await p.evaluate((c) => { let s = document.querySelector('#hide'); if (!s) { s = document.createElement('style'); s.id = 'hide'; document.head.append(s); } s.textContent = c; }, css); o.push(await p.screenshot({ clip, encoding: 'base64', captureBeyondViewport: false })); } await p.evaluate(() => document.querySelector('#hide').remove()); return o; };
  const kept = ([on, off]) => off > 0 && on >= off * .8;
  // the letter right after (and before) a highlight: its box on the page
  const beside = (sel, i, after) => p.evaluate((sel, i, after) => { const h = document.querySelectorAll(sel)[i], t = after ? h.nextSibling : h.previousSibling, s = t?.nodeType === 3 ? t.data : ''; if (!/\S/.test(after ? s[0] || '' : s.at(-1) || '')) return null; h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = document.createRange(), k = after ? 0 : s.length - 1; r.setStart(t, k); r.setEnd(t, k + 1); const b = r.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height }; }, sel, i, after);
  const HIDE = ':has(> [data-pen^=highlight]){ -webkit-text-fill-color:transparent !important; }';
  for (const w of [1440, 390]) { await p.setViewport({ width: w, height: 900, deviceScaleFactor: 2 });
    const stops = [], notes = [];
    for (const l of ['', '/ko']) for (const e of LISTED) {
      await p.goto(`${B}${l}/writing/${e}/`, { waitUntil: 'networkidle0' });
      const n = await p.$$eval('.post [data-pen^=highlight]', (x) => x.length);
      for (let i = 0; i < n; i++) { const at = await beside('.post [data-pen^=highlight]', i, true); if (at) { await sleep(150); stops.push([l + e, ...await seen(await shoot(at, HIDE))]); } }
      // a note's arrow stays clear of the note's own words: 3px or more (6 at this scale)
      if (e === 'the-sheet') for (let i = 0; i < 2; i++) { const at = await p.evaluate((i) => { const h = document.querySelectorAll('.mnote [data-pen]')[i]; h.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = h.getBoundingClientRect(); return { x: 0, y: b.top + scrollY - 10, width: innerWidth, height: b.height + 40 }; }, i); await sleep(200);
        const s = await shoot(at, '.mnote{ -webkit-text-fill-color:transparent !important; }');
        notes.push([l + e, await p.evaluate(async ([, line, words, none]) => { const [a, b, c] = await Promise.all([line, words, none].map(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); }));
          const pts = (m) => { const o = []; for (let k = 0; k < m.data.length; k += 4) if (Math.abs(m.data[k] - c.data[k]) > 60) o.push([k / 4 % m.width, Math.floor(k / 4 / m.width)]); return o; }, A = pts(a), W = pts(b); let near = 1e9; for (const [x, y] of A) for (const [u, v] of W) { const d = Math.hypot(x - u, y - v); if (d < near) near = d; } return +near.toFixed(1); }, s)]); }
    }
<<<<<<< HEAD
    ok(`${w}: a highlight never covers the full stop, comma or colon after it`, stops.length >= 4 && stops.every(([, ...x]) => kept(x)), JSON.stringify(stops));
    if (w === 390) ok('390: a note\'s arrow keeps clear of the note\'s words', notes.length === 4 && notes.every(([, d]) => d >= 3), JSON.stringify(notes));
=======
    ok(`${w}: a highlight never covers the full stop, comma or colon after it`, stops.length === 6 && stops.every(([, ...x]) => kept(x)), JSON.stringify(stops));
    ok(`${w}: a note's arrow keeps clear of the note's words`, notes.length === 4 && notes.every(([, d]) => d >= 6), JSON.stringify(notes));
>>>>>>> origin/marks
  }
  // the four drawings, in the library: on white, gray and blue, with a letter right against each end
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  for (const l of ['', '/ko']) { await p.goto(`${B}${l}/library/`, { waitUntil: 'networkidle0' }); const got = [];
    const sel = '.lib-grounds [data-pen^=highlight]';
    await p.$$eval(sel, (x) => x.forEach((h) => { h.after('.'); h.before('('); h.parentElement.style.fontSize = '40px'; }));
    for (const id of [1, 2, 3, 4]) { await p.$$eval(sel, (x, id) => { x.forEach((h) => { h.dataset.pen = 'highlight-' + id; }); document.fonts.dispatchEvent(new Event('loadingdone')); }, id); await sleep(200);
      for (let i = 0; i < 3; i++) for (const after of [true, false]) { const at = await beside(sel, i, after); await sleep(100); got.push([`${id} ${['white', 'gray', 'blue'][i]} ${after ? '.' : '('}`, ...await seen(await shoot(at, HIDE))]); } }
    ok(`library ${l || '/en'}: no highlight covers the letter next to it, on white, gray or blue`, got.length === 24 && got.every(([, ...x]) => kept(x)), JSON.stringify(got)); }
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  const r = await p.evaluate(() => ({ still: document.documentElement.classList.contains('still'), pending: document.querySelectorAll('svg.mark.pending, .mark.pending').length, marks: document.querySelectorAll('.mk > svg.mark').length, arrows: document.querySelectorAll('svg.arrows > svg.mark').length }));
  ok('reduced motion: the home arrow shows drawn', r.still && r.pending === 0 && r.marks === 0 && r.arrows === 1, JSON.stringify(r));
  await p.evaluate(() => document.querySelector('#work a[href="/work/baze/"]').click()); await sleep(600);
  ok('reduced motion: navigation works', p.url().endsWith('/work/baze/'));
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(800);
  ok('reduced motion: Baze mock jumps to the end state', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze');
  await p.close();
};
