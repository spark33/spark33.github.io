import { B, KO, sleep, ok, mk } from '../helpers.mjs';

// 한국어: the /ko/ pages, the other-language link, staying in your language, landing on the same spot
export default async () => {
  const p = await mk();
  for (const path of KO) {
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    const m = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      alt: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang + ' ' + new URL(l.href).pathname),
      hangul: /[가-힣]/.test(document.querySelector('main').textContent),
      leak: [...document.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin && !a.matches('.langto, .zoom, .vplay') && a.pathname !== '/rss.xml' && !a.pathname.startsWith('/ko/')).map((a) => a.pathname),
      sw: document.querySelector('a.langto')?.getAttribute('href'),
      nav: [...document.querySelectorAll('.snav .links a')].map((a) => a.textContent).join(' '),
      font: [...document.fonts].some((f) => /Site Hangul/.test(f.family) && f.status === 'loaded'),
      slices: performance.getEntriesByType('resource').filter((r) => /PretendardVariable\.subset/.test(r.name)).length,
    }));
    ok(`ko ${path}: lang=ko, Korean text, hreflang en+ko`, m.lang === 'ko' && m.hangul && m.alt.includes('ko ' + path) && m.alt.includes('en ' + path.slice(3)), JSON.stringify(m));
    ok(`ko ${path}: a fresh visit starts at the top`, (await p.evaluate(() => scrollY)) === 0);
    ok(`ko ${path}: every internal link stays in Korean`, m.leak.length === 0, m.leak.join(' '));
    ok(`ko ${path}: English goes to the same page in English; the nav is Korean`, m.sw === path.slice(3) && m.nav === '작업 소개', `${m.sw} ${m.nav}`);
    ok(`ko ${path}: its Hangul is in the one file (over one slice of Pretendard: run scripts/ko-font.py)`, m.font && m.slices <= 1, `loaded=${m.font} slices=${m.slices}`);
  }
  { // the hand waits for the page, then comes in (IM혜민체, site.css 1 and hand.ts)
    const q = await mk(), seen = [];
    await q.evaluateOnNewDocument(() => { addEventListener('load', () => { window.__early = document.documentElement.classList.contains('hand-in') || performance.getEntriesByType('resource').some((r) => /Hyemin/.test(r.name)); }, true); });
    q.on('request', (r) => { if (/Hyemin/.test(r.url())) seen.push(r.url()); });
    await q.goto(B + '/ko/', { waitUntil: 'networkidle0' }); await q.evaluate(() => document.fonts.ready);
    const m = await q.evaluate(() => ({ early: window.__early, on: document.documentElement.classList.contains('hand-in'), face: [...document.fonts].some((f) => /IMHyemin/.test(f.family) && f.status === 'loaded'),
      stack: getComputedStyle(document.querySelector('.t-pen')).fontFamily }));
    ok('ko home: the pen notes get their Korean hand, after the page has loaded', m.early === false && m.on && m.face && seen.length > 0 && /IMHyemin.*Site Hangul/.test(m.stack), JSON.stringify(m));
    await q.close();
  }
  // The link says the other language's name, short to look at and in full to a screen reader
  const said = async (path) => { await p.goto(B + path, { waitUntil: 'networkidle0' }); return p.$eval('a.langto', (a) => { const r = a.getBoundingClientRect(); return [a.textContent, a.getAttribute('aria-label'), a.lang, a.hreflang, r.width >= 44 && r.height >= 44].join(); }); };
  const names = [await said('/'), await said('/ko/')];
  ok('the switch: 한 on English pages and EN on Korean ones, its full name for screen readers, 44px', names[0] === '한,한국어로 보기,ko,ko,true' && names[1] === 'EN,View in English,en,en,true', JSON.stringify(names));
  // English pages point 한 at their Korean twin, and keep it current across soft navigation
  await p.goto(B + '/', { waitUntil: 'networkidle0' });
  ok('en home: 한국어 → /ko/', (await p.$eval('a.langto', (a) => a.getAttribute('href'))) === '/ko/');
  await p.evaluate(() => document.querySelector('#writing a[href="/work/the-sheet/"]').click()); await sleep(900);
  ok('after soft nav, 한국어 → the Korean twin of this page', (await p.$eval('a.langto', (a) => a.getAttribute('href'))) === '/ko/work/the-sheet/');
  // switch mid-page: land on the same block, at about the same height
  await p.evaluate(() => document.querySelector('.prose figure.dd').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(400);
  const before = await p.evaluate(() => Math.round(document.querySelector('.prose figure.dd').getBoundingClientRect().top));
  await p.evaluate(() => document.querySelector('a.langto').scrollIntoView({ block: 'nearest', behavior: 'instant' }));
  const y = await p.evaluate(() => scrollY);
  await p.evaluate(() => document.querySelector('.prose figure.dd').scrollIntoView({ block: 'start', behavior: 'instant' })); await sleep(300);
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0' }), p.evaluate(() => document.querySelector('a.langto').click())]); await sleep(900);
  const after = await p.evaluate(() => ({ path: location.pathname, lang: document.documentElement.lang, top: Math.round(document.querySelector('.prose figure.dd').getBoundingClientRect().top), intro: document.documentElement.classList.contains('intro') }));
  ok('한국어 switches to /ko/ (lang ko)', after.path === '/ko/work/the-sheet/' && after.lang === 'ko' && !after.intro, JSON.stringify(after));
  ok('switching keeps your place on the page', Math.abs(after.top - before) < 120, `before=${before} after=${after.top} (y ${y})`);
  // Korean pages navigate softly among themselves
  await p.evaluate(() => document.querySelector('.snav a[href="/ko/work/"]').click()); await sleep(1200);
  ok('ko: the nav\'s 작업 goes to /ko/work/', new URL(p.url()).pathname === '/ko/work/', p.url());
  const ft = await p.evaluate(() => ({ h: document.querySelector('.site-foot h2').textContent, moon: document.querySelector('[data-moon-name]').textContent }));
  ok('ko: the footer and tonight\'s moon are in Korean', /[가-힣]/.test(ft.h) && /[가-힣]/.test(ft.moon), JSON.stringify(ft));
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0' }), p.evaluate(() => document.querySelector('a.langto').click())]);
  ok('English switches back to English', new URL(p.url()).pathname === '/work/' && (await p.evaluate(() => document.documentElement.lang)) === 'en', p.url());
  // phones: the switch sits in the top bar and is tappable
  const ph = await mk({ w: 390, h: 844, mobile: true });
  await ph.goto(B + '/ko/', { waitUntil: 'networkidle0' });
  const bx = await ph.evaluate(() => { const r = document.querySelector('a.langto').getBoundingClientRect(); return { x: r.left, r: r.right, y: r.top, h: r.height }; });
  ok('phone: the switch is visible in the bar', bx.r <= 390 && bx.y >= 0 && bx.y < 80 && bx.h >= 44, JSON.stringify(bx));
  await ph.close(); await p.close();
};
