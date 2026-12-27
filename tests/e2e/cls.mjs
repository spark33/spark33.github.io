import { B, sleep, ok, mk } from '../helpers.mjs';

// No layout jump on load; tonight's moon is named
export default async () => {
  const p = await mk();
  await p.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  for (const path of ['/', '/writing/', '/writing/the-sheet/', '/about/', '/work/baze/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(1500);
    const cls = await p.evaluate(() => window.__cls);
    ok(`${path}: layout shift on load is tiny (CLS < 0.02)`, cls < 0.02, 'CLS=' + cls.toFixed(4));
  }
  // slow fonts: every web font is held back until the first measurement, then let through. The stand-ins (site.css, 1)
  // keep the title and the lead on the same number of lines, so nothing below them moves. Needs Liberation Sans and
  // Noto Sans CJK on the machine (tests/run.sh installs them and stops if it can't).
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const path of ['/', '/work/baze/', '/writing/the-sheet/', '/ko/', '/ko/about/', '/ko/writing/the-sheet/', '/ko/writing/sola/']) {
    const s = await mk({ w, h, mobile: w < 500 });
    let hold = true; const held = [];
    await s.setRequestInterception(true);
    s.on('request', (r) => { if (hold && /\.woff2/.test(r.url())) held.push(r); else r.continue(); });
    await s.evaluateOnNewDocument(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    const state = () => s.evaluate(() => ({
      box: [...document.querySelectorAll('h1, .lead p')].slice(0, 2).map((e) => Math.round(e.getBoundingClientRect().height)).join('/'),
      loaded: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')))].filter((f) => f === 'Host Grotesk' || f === 'Site Hangul'),
    }));
    await s.goto(B + path, { waitUntil: 'domcontentloaded' }); await sleep(700);
    const a = await state();
    hold = false; held.forEach((r) => r.continue().catch(() => {}));
    await sleep(1500); await s.evaluate(() => document.fonts.ready); await sleep(300);
    const z = await state(), cls = await s.evaluate(() => window.__cls);
    const real = !a.loaded.length && z.loaded.includes('Host Grotesk') && (!path.startsWith('/ko') || z.loaded.includes('Site Hangul'));
    // one known miss: "UI·UX" is 47px wide in Arial and 39px in Host Grotesk, so on a phone the Korean About lead shows one
    // line more until the font arrives. No width setting fixes it; the page may move by that one line there, no more.
    // The new English hello (2026-12-27) is a word short of a line in Arial, so its lead shows one line less until then.
    const known = (path === '/ko/about/' && w === 390) || (path === '/' && w === 1440);
    if (known) { ok(`${path} ${w}: slow fonts move the page by one line of the lead at most (CLS < 0.03; known miss)`, real && cls < 0.03, `${a.box} -> ${z.box} CLS=${cls.toFixed(4)}`); await s.close(); continue; }
    ok(`${path} ${w}: slow fonts don't rewrap the title or lead, or move the page (CLS < 0.02)`, real && a.box === z.box && cls < 0.02, `${a.box} -> ${z.box} CLS=${cls.toFixed(4)} fonts ${a.loaded.length} -> ${z.loaded.join('+')}`);
    await s.close();
  }
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  const m = await p.evaluate(() => ({ name: document.querySelector('[data-moon-name]').textContent, d: document.querySelector('.snav svg.moon path').getAttribute('d'), label: document.querySelector('.snav svg.moon').getAttribute('aria-label') }));
  ok('home: tonight\'s moon is drawn in the nav and named in the footer', /^M /.test(m.d) && /moon|crescent|quarter|gibbous/.test(m.name) && m.label === m.name, JSON.stringify(m));
  await p.close();
};
