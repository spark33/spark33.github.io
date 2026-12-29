import { B, OUT, LISTED, sleep, ok, mk, colLeft } from '../helpers.mjs';

// The home: the hello, the strip of five pictures, the five stories (each piece's own words and one of its figures) and the short
// About, in both languages, desktop, tablet and phone. What the hello and the lead say isn't checked beyond who's speaking.
const STORIES = ['palette', 'the-sheet', 'redesign-skill', 'data-model', 'sola'];
export default async () => {
  for (const [w, h, mobile] of [[1440, 900, false], [820, 1180, false], [390, 844, true]]) for (const L of ['', '/ko']) {
    const p = await mk({ w, h, mobile });
    await p.goto(B + L + '/?still=1', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await sleep(500);
    const r = await p.evaluate((colLeft) => { const cl = eval(colLeft); const q = (s) => document.querySelector(s), R = (s) => q(s).getBoundingClientRect(); const h1 = q('#claim'), lh = parseFloat(getComputedStyle(h1).lineHeight);
      const marks = [...document.querySelectorAll('.mk[data-mark], [data-arrow-to], [data-pen]')].filter((m) => { const b = m.getBoundingClientRect(); return b.width && b.top < innerHeight && b.bottom > 0; }).length;
      return { text: h1.textContent, lines: [...h1.children].map((s) => Math.round(s.getBoundingClientRect().height / lh)), fs: parseFloat(getComputedStyle(h1).fontSize), leadFs: parseFloat(getComputedStyle(q('.page-head .lead p')).fontSize), marks,
        title: document.title, desc: q('meta[name=description]').content, og: q('meta[property="og:title"]').content, ogd: q('meta[property="og:description"]').content,
        leadL: Math.round(R('.page-head .lead').left - (innerWidth < 768 ? cl(1) : cl(innerWidth < 1200 ? 4 : 3))), places: document.querySelectorAll('#about .cv > li').length, over: document.documentElement.scrollWidth - innerWidth,
        nav: R('.snav .langto').bottom < innerHeight }; }, colLeft.toString());
    const tag = `${w} ${L || 'en'}`, fs = { 1440: 47.95, 820: 36, 390: L ? 29.25 : 31.98 }[w];
    ok(`home ${tag}: Sean's hello is the h1, in the first person, at title size (${fs}): hi on a line of its own, what he does on ${mobile ? 'two' : 'one'} more`, (L ? /^안녕하세요, 박상현이에요\. BAZE의 / : /^Hi, I’m Sean\. I lead /).test(r.text) && r.lines.join() === (mobile ? '1,2' : '1,1') && Math.abs(r.fs - fs) < .2, JSON.stringify(r));
    ok(`home ${tag}: no hand marks in the first screen; the lead on its edge at ${mobile ? 17 : 24}`, r.marks === 0 && Math.abs(r.leadL) <= 1 && r.leadFs === (mobile ? 17 : 24), JSON.stringify(r));
    ok(`home ${tag}: title, description and share text say who and what`, r.title === r.og && r.desc === r.ogd && (L ? /BAZE 프로덕트·프론트엔드 리드/.test(r.title) && /BAZE/.test(r.desc) && /박상현/.test(r.desc) : /^Sean Park · /.test(r.title) && /I lead product and frontend for Baze/.test(r.desc)), JSON.stringify([r.title, r.desc]));
    ok(`home ${tag}: three places, the menu in the first screen, nothing wider than the page`, r.places === 3 && r.nav && r.over <= 0, JSON.stringify(r));
    // the strip: five loaded pictures in the page's language, in the first screen, from the page's edge, one of them cut by the right edge
    const st = await p.evaluate(async (colLeft) => { const cl = eval(colLeft), u = document.querySelector('.strip ul'), im = [...u.querySelectorAll('.strip-pic picture img')]; await Promise.all(im.map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); })); const b = im.map((i) => i.getBoundingClientRect());
      return { to: [...u.querySelectorAll('a')].map((a) => a.getAttribute('href')), src: im.map((i) => new URL(i.currentSrc).pathname), n: im.map((i) => i.naturalWidth), left: Math.round(b[0].left - cl(1)), top: Math.round(b[0].top), low: Math.round(b[0].top + b[0].height / 2), w: Math.round(b[0].width), cut: b.some((x) => x.left < innerWidth - 24 && x.right > innerWidth), words: [...u.querySelectorAll('span')].map((s) => s.textContent), titles: [...document.querySelectorAll('.story .tt')].map((s) => s.textContent) }; }, colLeft.toString());
    ok(`home ${tag}: the strip has a picture per piece, in the page's language, starts on column 1 in the first screen, and shows that it goes on`, st.to.join() === STORIES.map((s) => '#story-' + s).join() && st.src.every((s, i) => s === `/strip/${STORIES[i]}-${L ? 'ko' : 'en'}${w < 768 && STORIES[i] !== 'sola' ? '-phone' : ''}.webp`) && st.n.every((x, i) => x === (/-phone/.test(st.src[i]) ? 984 : 1200)) && Math.abs(st.left) <= 1 && st.low < h && st.w >= 260 && st.cut && st.words.join() === st.titles.join(), JSON.stringify(st));
    // the stories: the piece's words, one figure each, the way in; pictures from column 1, drawings from the text's edge: column 3, 4 under 1200
    const so = await p.evaluate(async (colLeft) => { const cl = eval(colLeft), out = []; for (const s of document.querySelectorAll('.story')) { s.scrollIntoView({ behavior: 'instant' }); const im = s.querySelector('.pbody img'); if (im) for (let k = 0; k < 40 && !(im.complete && im.naturalWidth); k++) await new Promise((r) => setTimeout(r, 100));
      const f = s.querySelector('.pbody figure').getBoundingClientRect(), a = s.querySelector('.links a'), t = s.querySelector('.told').getBoundingClientRect(), lead = !!s.querySelector('.lead');
      out.push({ id: s.dataset.s, href: a.getAttribute('href'), says: a.textContent, dek: s.querySelector('.dek').textContent, told: s.querySelectorAll('.told > p').length, figs: s.querySelectorAll('.pbody figure').length, h: Math.round(f.height), pic: !im || im.naturalWidth > 0, cap: s.querySelector('figcaption').textContent.length, edge: Math.round(f.left - (lead || innerWidth < 768 ? cl(1) : cl(innerWidth < 1200 ? 4 : 3))), text: Math.round(t.left - (innerWidth < 768 ? cl(1) : cl(innerWidth < 1200 ? 4 : 3))), note: s.querySelectorAll('.mnote').length, foot: s.querySelectorAll('.told :is(.sn, .snref, .sntoggle, [data-pen])').length }); } return out; }, colLeft.toString());
    ok(`home ${tag}: five stories in the strip's order, each with one paragraph, a way into the piece and one figure`, so.map((x) => x.id).join() === STORIES.join() && so.every((x) => x.href === `${L}/work/${x.id}/` && x.says.length > 20 && /\d/.test(x.says) && x.dek.length > 30 && x.told === 2 && x.figs === 1 && x.h > 120 && x.pic && x.cap > 10 && !x.foot), JSON.stringify(so));
    // the home's spacing (2026-12-29). In a story: title to words, to the link, to the figure or the note over it, and from the end of the
    // figure to the next story. Measured on the figure itself: a drawing's own margin used to double the gap over it. And a section outranks its stories
    const sp = await p.evaluate(() => { const q = (s) => document.querySelector(s), R = (e) => e.getBoundingClientRect(), fs = (e) => parseFloat(getComputedStyle(e).fontSize), all = [...document.querySelectorAll('.story')], gap = (a, b) => Math.round(R(b).top - R(a).bottom);
      return { gaps: all.map((s, i) => { const [d, l] = s.querySelectorAll('.told > p'), f = s.querySelector('.pbody figure');
        return [gap(s.querySelector('h3'), d), gap(d, l), gap(l, s.querySelector('.mnote') || f), ...(all[i + 1] ? [gap(f, all[i + 1])] : [])]; }),
        sec: [gap(q('#h-writing'), all[0]), gap(q('#h-about'), q('#about .col-body > p'))], h2: Math.min(fs(q('#h-writing')), fs(q('#h-about'))), h3: fs(q('.story h3')) }; });
    const want = w < 768 ? [24, 8, 48, 80] : [48, 16, 64, 128];
    ok(`home ${tag}: every story is spaced the same, and Work and About are bigger than its title and as far from what they name`, sp.gaps.length === STORIES.length && sp.gaps.every((g) => g.every((x, k) => Math.abs(x - want[k]) <= 1)) && sp.sec.every((x) => Math.abs(x - want[2]) <= 1) && sp.h2 > sp.h3, JSON.stringify(sp));
    ok(`home ${tag}: a story's words on the text's edge, its picture from column 1 or its drawing from the text's edge; one hand note on the page`, so.every((x) => Math.abs(x.edge) <= 1 && Math.abs(x.text) <= 1) && so.reduce((n, x) => n + x.note, 0) === 1, JSON.stringify(so.map((x) => [x.id, x.edge, x.text, x.note])));
    // each story's words are the piece's own
    for (const x of so) { const html = await (await fetch(B + x.href)).text(), flat = (t) => t.replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;|’/g, "'").replace(/&quot;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); ok(`home ${tag}: the ${x.id} story says what the piece says`, flat(html).includes(flat(x.dek)), x.dek.slice(0, 60)); }
    // a picture in the strip goes to its story, and the keyboard goes on from there
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.focus('.strip li:nth-child(4) a'); await sleep(300);
    const seen = await p.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1; });
    await p.keyboard.press('Enter'); await sleep(900); const top = await p.evaluate(() => Math.round(document.querySelector('#story-data-model h3').getBoundingClientRect().top)); await p.keyboard.press('Tab'); await sleep(200);
    ok(`home ${tag}: by keyboard, a picture slides into view, Enter goes to its story, and Tab goes on in that story`, seen && top >= 0 && top < 160 && await p.evaluate(() => !!document.activeElement.closest('#story-data-model')), `seen ${seen} top ${top}`);
    await p.close();
  }
  // h1 sizes: every page's h1 is title size (48), and so is the footer's email
  { const p = await mk();
    for (const L of ['', '/ko']) for (const path of ['/', '/work/', '/about/', '/work/baze/', '/work/the-sheet/', '/work/attention/']) {
      await p.goto(B + L + path, { waitUntil: 'networkidle0' });
      const z = await p.evaluate(() => ['h1', '.site-foot .mail'].map((s) => Math.round(parseFloat(getComputedStyle(document.querySelector(s)).fontSize) * 10) / 10));
      ok(`sizes ${L}${path}: the h1 and the footer's email are 48 at 1440`, z.every((x) => Math.abs(x - 48) < .1), z.join('/'));
    }
    await p.close(); }
  // the viewer: a click or Enter opens the picture at full size in a dialog with its caption; the page behind doesn't scroll;
  // Esc, Close and a click beside the picture close it, and focus goes back to the figure. Pointing at the picture moves nothing.
  for (const [path, sel] of [['/', '.story a.zoom'], ['/ko/', '.story a.zoom'], ['/work/baze/', '.case a.zoom'], ['/work/the-sheet/', '.prose a.zoom'], ['/ko/work/the-sheet/', '.pbody > .lead a.zoom']]) {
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
      await p.evaluate(() => document.querySelector('.under-strip a[href="/work/baze/"]').click()); await sleep(1500);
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
  for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, false], [390, 844, true], [360, 800, true], [320, 640, true]]) for (const L of ['', '/ko']) for (const [path, n] of [['/work/baze/', 1], ['/work/the-sheet/', 2]]) {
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
    ok(`${tag}: ${n === 1 ? 'the old name is struck out' : 'no crossed-out options'}`, n === 1 ? r.strikes === 1 && r.circles === 0 : r.strikes === 0 && r.circles === 0, JSON.stringify(r));
    await p.close();
  }
  // Work and About
  for (const L of ['', '/ko']) {
    const p = await mk();
    await p.goto(B + L + '/work/', { waitUntil: 'networkidle0' });
    const wr = await p.evaluate(() => ({ h1: document.querySelector('h1').textContent, kase: document.querySelector('.rows > li:first-child a').getAttribute('href'), ids: [...document.querySelectorAll('.rows > li')].map((l) => l.id), me: [...document.querySelectorAll('.rows .me')].map((m) => m.textContent), cur: document.querySelector('.snav [aria-current="page"]')?.getAttribute('href') }));
    ok(`work ${L || 'en'}: the case study, then every listed piece as a row, with its kind and no date, and its slug as the id; the nav marks Work`, wr.h1 === (L ? '작업' : 'Work') && wr.kase === L + '/work/baze/' && wr.ids.join() === ['baze', ...LISTED].join() && wr.me.length === LISTED.length + 1 && wr.me.every((x, i) => (L ? (i ? /^(만들기|디자인)$/ : /^케이스 스터디$/) : i ? /^(Building|Design)$/ : /^Case study$/).test(x)) && wr.cur === L + '/work/', JSON.stringify(wr));
    await p.goto(B + L + '/about/', { waitUntil: 'networkidle0' });
    const ab = await p.evaluate(() => ({ blocks: [...document.querySelectorAll('.essay-block h2')].map((h) => h.textContent), hello: document.querySelectorAll('.about-page .lead > p').length, places: document.querySelectorAll('.cv > li').length, story: document.querySelectorAll('#from p').length, cur: document.querySelector('.snav [aria-current="page"]')?.getAttribute('href') }));
    ok(`about ${L || 'en'}: the hello, where I'm from (the story), where I've worked (3 places); the nav marks About`, ab.hello === 3 && ab.blocks.length === 2 && ab.places === 3 && ab.story === 2 && ab.cur === L + '/about/', JSON.stringify(ab));
    await p.close();
  }
};
