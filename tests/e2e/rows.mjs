import { B, LISTED, PAGES, sleep, ok, setPhase, mk } from '../helpers.mjs';

// The rows never move: every row's box is the same before and while you point at or focus any row, at 1440 and
// 1024, on Work and a piece's Keep reading; pointing underlines the title and nothing else
const still = async () => {
  const rects = () => [...document.querySelectorAll('.rows > li')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; }).map((x) => x.map((v) => Math.round(v * 2) / 2));
  const diff = (a, b) => a.length !== b.length ? 99 : Math.max(0, ...a.flatMap((r, i) => r.map((v, k) => Math.abs(v - b[i][k]))));
  for (const [w, hgt] of [[1440, 900], [1024, 768]]) {
    for (const path of ['/work/', '/ko/work/', '/work/palette/', '/ko/work/palette/']) {
      const p = await mk({ w, h: hgt }); setPhase(`rows ${w} ${path}`);
      await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
      await p.evaluate(() => document.querySelector('.rows').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(400);
      const base = await p.evaluate(rects); let pt = 0, kb = 0, under = false;
      const n = await p.$$eval('.rows > li', (l) => l.length);
      for (let i = 0; i < n; i++) {
        const ti = (await p.$$('.rows > li .ti'))[i], bb = await ti.boundingBox();
        if (bb.y < 0 || bb.y + bb.height > hgt) { await ti.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200); }
        const b2 = await ti.boundingBox(); await p.mouse.move(b2.x + Math.min(30, b2.width / 2), b2.y + b2.height / 2, { steps: 3 }); await sleep(300);
        pt = Math.max(pt, diff(base, await p.evaluate(rects)));
      }
      await p.mouse.move(2, 2); await sleep(300);
      await p.evaluate(() => document.querySelector('.rows a').focus()); await sleep(300);
      for (let i = 0; i < n; i++) { if (i) { await p.keyboard.press('Tab'); await sleep(250); } kb = Math.max(kb, diff(base, await p.evaluate(rects))); }
      ok(`${w} ${path}: no row moves on pointer or keyboard`, pt <= .5 && kb <= .5, `pointer ${pt}px, keyboard ${kb}px`);
      // headless Chrome reports no hover-capable pointer, so the hover rule is checked in the stylesheet: it underlines the title, nothing else
      if (w === 1440 && path === '/work/') under = await p.evaluate(() => [...document.styleSheets].flatMap((ss) => { try { return [...ss.cssRules]; } catch { return []; } }).flatMap((r) => r.cssRules ? [...r.cssRules] : [r]).some((r) => /\.rows \.row:hover \.ti/.test(r.selectorText || '') && /underline/.test(r.style?.textDecoration || r.style?.textDecorationLine || '')));
      if (w === 1440 && path === '/work/') ok('rows: pointing at a row underlines its title (and changes nothing else)', under);
      await p.close();
    }
  }
};

// A list of pieces reads as pieces: the same group gap between rows on every page that has them, at least twice a row's own
// title-to-dek gap where they stack; the home's places have it over and under them; the case study's facts are in two columns on a tablet
const gaps = async () => {
  for (const [w, h, m] of [[1440, 900], [1024, 768], [820, 1180], [390, 844, true]]) for (const path of ['/', '/ko/', '/work/', '/work/palette/', '/ko/work/sola/', '/work/baze/', '/ko/work/baze/']) {
    const p = await mk({ w, h, mobile: !!m }); setPhase(`rows gap ${w} ${path}`);
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    const g = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(), li = [...document.querySelectorAll('.rows > li')], cv = document.querySelector('#about .cv');
      return { gaps: li.slice(1).map((e, i) => Math.round(R(e).top - R(li[i]).bottom)), own: li.map((e) => Math.round(R(e.querySelector('.de')).top - R(e.querySelector('.ti')).bottom)),
        cv: cv ? [R(cv).top - R(cv.previousElementSibling).bottom, R(cv.nextElementSibling).top - R(cv).bottom].map(Math.round) : [],
        cols: new Set([...document.querySelectorAll('.glance .g-list > div')].map((e) => Math.round(R(e).left))).size, sw: document.documentElement.scrollWidth - innerWidth }; });
    const want = w < 768 ? 48 : 64, stacked = w < 1024, kase = path.endsWith('/baze/'), piece = /\/work\/(?!baze)./.test(path), near = (x) => Math.abs(x - want) <= 1;
    if (path !== '/' && path !== '/ko/') ok(`${w} ${path}: ${want}px between pieces${stacked ? ', at least twice the gap inside one' : ''}`, g.gaps.length === (piece || kase ? 2 : LISTED.length) && g.gaps.every(near) && (!stacked || g.own.every((x) => x > 0 && x * 2 <= want)), JSON.stringify(g));
    if (path === '/' || path === '/ko/') ok(`${w} ${path}: 48px over the places and 32 under them`, g.cv.length === 2 && g.cv.every((x, i) => Math.abs(x - [48, 32][i]) <= 1), JSON.stringify(g.cv));
    if (kase || piece) ok(`${w} ${path}: the glance card's facts are in ${kase && w === 820 ? 'two columns' : 'one column'}`, g.cols === (kase && w === 820 ? 2 : 1) && g.sw <= 0, JSON.stringify(g));
    await p.close();
  }
};

// On a screen wider than the page (1440), every section stays centered at that width, Keep reading included
const edges = async () => {
  const p = await mk({ w: 1920, h: 1080 });
  for (const w of [1920, 2560]) { await p.setViewport({ width: w, height: 1080 });
    for (const path of PAGES) { setPhase(`edges ${w} ${path}`); await p.goto(B + path, { waitUntil: 'domcontentloaded' });
      const at = await p.evaluate(() => [...document.querySelectorAll('.wrap')].filter((e) => e.offsetWidth && !e.parentElement.closest('.wrap')).map((e) => { const r = e.getBoundingClientRect(); return [`${Math.round(r.left)} to ${Math.round(r.right)}`, e.className]; }));
      const want = `${(w - 1440) / 2} to ${(w + 1440) / 2}`, odd = at.filter(([x]) => x !== want);
      ok(`${w} ${path}: every section keeps the page's edges`, at.length > 1 && !odd.length, JSON.stringify(odd.length ? { want, odd } : want)); } }
  await p.close();
};

// The case study and every piece end on three things to read and All work: the case study first, then the next two in order
const ends = async () => {
  const p = await mk({ w: 1440, h: 900 });
  for (const L of ['', '/ko']) for (const id of ['baze', ...LISTED]) {
    setPhase(`ends ${L}/${id}`); await p.goto(B + `${L}/work/${id}/`, { waitUntil: 'domcontentloaded' });
    const i = LISTED.indexOf(id), want = (i < 0 ? LISTED.slice(0, 3) : ['baze', ...[1, 2].map((n) => LISTED[(i + n) % LISTED.length])]).map((x) => `${L}/work/${x}/`);
    const got = await p.evaluate(() => ({ k: document.querySelectorAll('.keep').length, last: document.querySelector('main').lastElementChild.matches('.keep'), rows: [...document.querySelectorAll('.keep .rows a')].map((a) => a.getAttribute('href')), all: [...document.querySelectorAll('.keep .links a')].map((a) => a.getAttribute('href')) }));
    ok(`${L}/work/${id}/ ends on ${want.map((x) => x.split('/').at(-2)).join(', ')} and All work`, got.k === 1 && got.last && got.rows.join() === want.join() && got.all[0] === `${L}/work/` && got.all.length === (i < 0 ? 2 : 1) && (i >= 0 || /baze\.co/.test(got.all[1])), JSON.stringify(got));
  }
  await p.close();
};

export default async () => {
  await still();
  await gaps();
  await ends();
  await edges();
};
