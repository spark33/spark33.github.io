import { B, OUT, LISTED, sleep, ok, mk, colLeft } from '../helpers.mjs';

// The home: the hello, the real screen that opens at full size, the whiteboard (the one marker),
// the writing rows and the short About, in both languages, desktop and phone
export default async () => {
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h, mobile });
    await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(500);
    const r = await p.evaluate((colLeft) => { const cl = eval(colLeft); const q = (s) => document.querySelector(s), R = (s) => q(s).getBoundingClientRect(); const h1 = q('#claim'), lh = parseFloat(getComputedStyle(h1).lineHeight);
      const marks = [...document.querySelectorAll('.mk[data-mark], [data-arrow-to]')].filter((m) => { const b = m.getBoundingClientRect(); return b.width && b.top < innerHeight && b.bottom > 0; }).length;
      const z = q('.page-head a.zoom'), im = z.querySelector('img');
      return { text: h1.textContent, lines: Math.round(R('#claim').height / lh), fs: parseFloat(getComputedStyle(h1).fontSize), leadFs: parseFloat(getComputedStyle(q('.page-head .lead p')).fontSize), marks,
        pic: { w: Math.round(im.getBoundingClientRect().width), col: Math.round((innerWidth > 767 ? cl(9) + (cl(9) - cl(5)) - 24 : innerWidth - cl(1)) - cl(1)), n: im.naturalWidth, alt: im.alt.length, href: z.getAttribute('href'), top: Math.round(im.getBoundingClientRect().top), name: z.textContent.trim() },
        title: document.title, desc: q('meta[name=description]').content, og: q('meta[property="og:title"]').content, ogd: q('meta[property="og:description"]').content,
        leadL: Math.round(R('.page-head .lead').left - (innerWidth > 767 ? cl(4) : cl(1))), rows: document.querySelectorAll('#writing .rows > li').length, places: document.querySelectorAll('#about .cv > li').length,
        asks: document.querySelectorAll('.wb .ask').length, circle: q('.wb .answer .mk > svg.mark')?.getAttribute('class') || '', email: R('.snav .action').bottom < innerHeight }; }, colLeft.toString());
    const tag = `${w} ${L || 'en'}`;
    ok(`home ${tag}: Sean's hello is the h1, in the first person, at display size (${mobile ? 34 : 64}), ${mobile ? '≤ 5' : '≤ 2'} lines`, (L ? /^안녕하세요, 박상현이에요\./ : /^Hi, I’m Sean\./).test(r.text) && r.lines <= (mobile ? 5 : 2) && Math.abs(r.fs - (mobile ? 33.93 : 63.94)) < .2, JSON.stringify(r));
    ok(`home ${tag}: no hand marks in the first screen; the lead on its edge at ${mobile ? 17 : 24}`, r.marks === 0 && Math.abs(r.leadL) <= 1 && r.leadFs === (mobile ? 17 : 24), JSON.stringify(r));
    ok(`home ${tag}: Baze's real model picker, as wide as the page, in the first screen (a phone gets the part of it that's readable there), a named link to the full-size file`, r.pic.n === (mobile ? 786 : 2283) && r.pic.alt > 40 && r.pic.w === r.pic.col && r.pic.top < h && r.pic.href === '/work/baze/picker.webp' && r.pic.name.length > 5, JSON.stringify(r.pic));
    ok(`home ${tag}: title, description and share text match the hello`, r.title === r.og && r.desc === r.ogd && (L ? /베이즈 프로덕트·프론트엔드 리드/.test(r.title) && /^안녕하세요/.test(r.desc) : /I lead product and frontend for Baze/.test(r.title) && /^Hi, I’m Sean/.test(r.desc)), JSON.stringify([r.title, r.desc]));
    ok(`home ${tag}: the whiteboard (three asks, one marker circle), five writing rows, four places, Email in the first screen`, r.asks === 3 && /mark--circle/.test(r.circle) && /w-marker/.test(r.circle) && r.rows === 5 && r.places === 4 && r.email, JSON.stringify(r));
    const sa = await p.evaluate(async () => { const i = document.querySelector('.figrow img'); i.scrollIntoView({ block: 'center', behavior: 'instant' }); for (let k = 0; k < 30 && !(i.complete && i.naturalWidth); k++) await new Promise((r) => setTimeout(r, 100)); return { src: i.getAttribute('src'), n: i.naturalWidth, h: Math.round(i.getBoundingClientRect().height) }; });
    ok(`home ${tag}: the Super Agent screen loads when you reach it, in the page's language`, sa.n === 1056 && sa.h > 150 && sa.src.endsWith(L ? '-ko.webp' : '-en.webp'), JSON.stringify(sa));
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    if (!mobile) for (const W of [1440, 1200, 1024, 820]) { await p.setViewport({ width: W, height: h }); await sleep(400);
      const c = await p.evaluate(() => { const a = document.querySelector('#anc1').getBoundingClientRect(), o = document.querySelector('.wb .answer .mk > svg.mark path').getBoundingClientRect(); return { gap: Math.round(o.top - a.top), over: a.left > o.left && a.left < o.right }; });
      ok(`home ${W} ${L || 'en'}: the first ask's arrow stops over the marker circle, off its line`, c.gap >= 6 && c.gap <= 30 && c.over, JSON.stringify(c)); }
    if (!mobile) await p.setViewport({ width: w, height: h });
    if (!mobile) await p.screenshot({ path: `${OUT}/shots/home-${L ? 'ko' : 'en'}-${w}-first.png` });
    await p.close();
  }
  // h1 sizes: display (64) is the home's; every other page's h1 is title size (48), and so is the footer's email
  { const p = await mk();
    for (const L of ['', '/ko']) for (const path of ['/writing/', '/about/', '/work/baze/', '/writing/the-sheet/', '/writing/attention/']) {
      await p.goto(B + L + path, { waitUntil: 'networkidle0' });
      const z = await p.evaluate(() => ['h1', '.site-foot .mail'].map((s) => Math.round(parseFloat(getComputedStyle(document.querySelector(s)).fontSize) * 10) / 10));
      ok(`sizes ${L}${path}: the h1 and the footer's email are 48 at 1440`, z.every((x) => Math.abs(x - 48) < .1), z.join('/'));
    }
    await p.close(); }
  // the viewer: a click or Enter opens the picture at full size in a dialog with its caption; the page behind doesn't scroll;
  // Esc, Close and a click beside the picture close it, and focus goes back to the figure. Pointing at the picture moves nothing.
  for (const [path, sel] of [['/', '.page-head a.zoom'], ['/ko/', '.page-head a.zoom'], ['/work/baze/', '.case a.zoom'], ['/writing/the-sheet/', '.prose a.zoom'], ['/ko/writing/the-sheet/', '.pbody > .lead a.zoom']]) {
    const p = await mk(); const ko = path.startsWith('/ko/');
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(900);
    const box = () => p.$eval(sel, (e) => { const r = (x) => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10).join(); }; const im = e.querySelector('img'), cs = getComputedStyle(im); return [r(e), r(im), r(e.closest('figure').querySelector('figcaption')), cs.transform, cs.scale, cs.filter, cs.opacity, cs.boxShadow].join('|'); });
    const b0 = await box(); await p.hover(sel); await sleep(500);
    ok(`viewer ${path}: pointing at the picture moves and changes nothing (zoom-in cursor)`, (await box()) === b0 && (await p.$eval(sel, (e) => getComputedStyle(e).cursor)) === 'zoom-in', b0);
    const st = () => p.evaluate((s) => { const d = document.querySelector('dialog.viewer'), i = d?.querySelector('img'), a = document.querySelector(s); return { open: !!d?.open, w: i ? Math.round(i.getBoundingClientRect().width) : 0, nat: i?.naturalWidth || 0, src: i ? new URL(i.src).pathname : '', want: a.getAttribute('href'), cap: d?.querySelector('.vcap').textContent || '', close: d?.querySelector('.vclose').textContent || '', name: (d?.getAttribute('aria-label') || '') === d?.querySelector('.vcap').textContent, focus: d?.open ? document.activeElement === d.querySelector('.vclose') : document.activeElement === a, lock: getComputedStyle(document.documentElement).overflow, y: scrollY }; }, sel);
    const y0 = await p.evaluate(() => scrollY);
    await p.click(sel); await sleep(400);
    const o = await st();
    ok(`viewer ${path}: a click opens the full-size picture with its caption, named, on Close, in the page's language`, o.open && o.src === o.want && o.nat > 0 && Math.abs(o.w - Math.min(o.nat, 2160)) <= 1 && o.cap.length > 20 && o.name && o.focus && o.lock === 'hidden' && o.close === (ko ? '닫기' : 'Close'), JSON.stringify(o));
    await p.keyboard.press('Escape'); await sleep(300);
    const c1 = await st(); ok(`viewer ${path}: Esc closes it; focus returns to the picture and the page hasn't moved`, !c1.open && c1.focus && c1.lock !== 'hidden' && c1.y === y0, JSON.stringify(c1));
    await p.keyboard.press('Enter'); await sleep(400); const o2 = await st(); await p.keyboard.press('Enter'); await sleep(300); const c2 = await st();
    ok(`viewer ${path}: Enter opens it, Enter on Close closes it`, o2.open && !c2.open && c2.focus, JSON.stringify([o2.open, c2]));
    await p.click(sel); await sleep(400); await p.mouse.click(700, 20); await sleep(300); const c3 = await st();
    ok(`viewer ${path}: a click beside the picture closes it`, !c3.open && c3.focus, JSON.stringify(c3));
    const mod = await p.evaluate((s) => { let kept = null; const f = (e) => { kept = !e.defaultPrevented; e.preventDefault(); }; addEventListener('click', f); document.querySelector(s).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); removeEventListener('click', f); return { kept, open: !!document.querySelector('dialog.viewer')?.open }; }, sel);
    ok(`viewer ${path}: a Ctrl-click is left to the browser (new tab)`, mod.kept === true && !mod.open, JSON.stringify(mod));
    if (path === '/') { // after a page change the next page's own viewer works; leaving with it open leaves nothing behind
      await p.evaluate(() => document.querySelector('.snav .links a[href="/work/baze/"]').click()); await sleep(1500);
      ok('viewer: gone after a page change', await p.evaluate(() => !document.querySelector('dialog.viewer') && location.pathname === '/work/baze/'));
      await p.evaluate(() => document.querySelector('.case a.zoom').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(400);
      await p.click('.case a.zoom'); await sleep(400);
      ok('viewer: works on the next page', await p.evaluate(() => !!document.querySelector('dialog.viewer')?.open && document.querySelectorAll('dialog.viewer').length === 1));
      await p.goBack(); await sleep(1500);
      ok('viewer: Back with the viewer open leaves no dialog or scroll lock behind', await p.evaluate(() => !document.querySelector('dialog.viewer') && !document.documentElement.classList.contains('viewing')), p.url());
    }
    await p.close();
  }
  // Sean's hand on the case study and the-sheet: notes in the margin (above the picture on phones and on the lead picture), never
  // on the picture; their arrows drawn; the old name struck; the options that lost struck and the grid circled once
  for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, false], [390, 844, true], [360, 800, true], [320, 640, true]]) for (const L of ['', '/ko']) for (const [path, n] of [['/work/baze/', 1], ['/writing/the-sheet/', 2]]) {
    const p = await mk({ w, h, mobile });
    await p.goto(B + L + path + '?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(500);
    const r = await p.evaluate(() => { const q = (s) => [...document.querySelectorAll(s)], bx = (e) => e.getBoundingClientRect();
      return { sw: document.documentElement.scrollWidth, notes: q('.mnote').map((m) => { const t = bx(m.querySelector('span')), im = bx(m.parentElement.querySelector('img')), pa = m.querySelector('svg.pen path') || m.parentElement.querySelector('svg.arrows path'), ab = pa ? bx(pa) : null, cap = m.closest('figure').previousElementSibling, pb = cap ? bx(cap) : null;
          return { words: m.textContent.trim(), on: t.right > im.left + 1 && t.left < im.right - 1 && t.bottom > im.top + 1 && t.top < im.bottom - 1, left: Math.round(t.left), right: Math.round(t.right), clearOfText: !pb || !(t.top < pb.bottom && t.bottom > pb.top && t.left < pb.right && t.right > pb.left), arrow: ab ? Math.round(Math.max(ab.width, ab.height)) : 0, above: t.bottom <= im.top, arrowIn: ab ? Math.round(ab.bottom - im.top) : 0 }; }),
        strikes: q('.mk[data-mark="strike"] > svg.mark, .hlist del > svg.pen-strike').length, circles: q('.hlist svg.pen-circle.pen-pink').length, hlist: q('.hlist').map((e) => Math.round(Math.max(...[...e.children].map((c) => bx(c).right)))) }; });
    const tag = `hand ${w} ${L}${path}`;
    ok(`${tag}: ${n} note${n > 1 ? 's' : ''}, off the picture and the text, inside the page, each with its arrow`, r.notes.length === n && r.notes.every((x) => !x.on && x.clearOfText && x.left >= 0 && x.right <= w && x.arrow > 12 && x.words.length > 4) && r.sw <= w, JSON.stringify(r));
    if (mobile && n === 1) ok(`${tag}: on a phone the two screens stack, each as wide as the text`, await p.evaluate(() => { const [a, b] = [...document.querySelectorAll('.shot.two img')].map((i) => i.getBoundingClientRect()); return b.top >= a.bottom && a.width >= innerWidth - 41; }));
    if (mobile) ok(`${tag}: on a phone the note is above the picture and its arrow stops at the frame`, r.notes.every((x) => x.above && x.arrowIn <= 0), JSON.stringify(r.notes));
    ok(`${tag}: ${n === 1 ? 'the old name is struck out' : 'the two options are struck and the grid circled'}`, n === 1 ? r.strikes === 1 && r.circles === 0 : r.strikes === 2 && r.circles === 1 && r.hlist.every((x) => x <= w), JSON.stringify(r));
    await p.close();
  }
  // the writing index and About
  for (const L of ['', '/ko']) {
    const p = await mk();
    await p.goto(B + L + '/writing/', { waitUntil: 'networkidle0' });
    const wr = await p.evaluate(() => ({ h1: document.querySelector('h1').textContent, ids: [...document.querySelectorAll('.rows > li')].map((l) => l.id), me: [...document.querySelectorAll('.rows .me')].map((m) => m.textContent.length > 4).every(Boolean), cur: document.querySelector('.snav [aria-current="page"]')?.getAttribute('href') }));
    ok(`writing ${L || 'en'}: every listed piece as a row, with its facts line and its slug as the id; the nav marks Writing`, wr.ids.join() === LISTED.join() && wr.me && wr.cur === L + '/writing/', JSON.stringify(wr));
    await p.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    const ab = await p.evaluate(() => ({ blocks: [...document.querySelectorAll('.essay-block h2')].map((h) => h.textContent), places: document.querySelectorAll('.cv > li').length, did: document.querySelectorAll('.cv .did').length, story: document.querySelectorAll('#from p').length, tw: document.querySelectorAll('#how .towrite').length, cur: document.querySelector('.snav [aria-current="page"]')?.getAttribute('href') }));
    ok(`about ${L || 'en'}: where I'm from (the story), where I've worked (4 places, what I did at each), how I work (still to write); the nav marks About`, ab.blocks.length === 3 && ab.places === 4 && ab.did === 4 && ab.story >= 3 && ab.tw <= 1 && ab.cur === L + '/about/', JSON.stringify(ab));
    await p.close();
  }
};
