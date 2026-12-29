import { B, sleep, browser, launch, ok, mk } from '../helpers.mjs';

// Copy button, no hover cards, keyboard
export default async () => {
  const p = await mk();
  const ctx = browser.defaultBrowserContext(); await ctx.setPermission(B, ...['clipboard-read', 'clipboard-write'].map((name) => ({ permission: { name }, state: 'granted' })));
  await p.goto(B + '/work/the-sheet/', { waitUntil: 'networkidle0' }); await sleep(300);
  const btn = '[data-copylink]';
  await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), btn); await sleep(200);
  const label = await p.$eval(btn, (e) => e.textContent);
  await p.click(btn); await sleep(200); await p.click(btn); await sleep(1800);
  ok('copy: label comes back after a double click', (await p.$eval(btn, (e) => e.textContent)) === label, await p.$eval(btn, (e) => e.textContent));
  // v2 has no hover cards: pointing at a link shows nothing extra and moves nothing
  await p.goto(B + '/', { waitUntil: 'networkidle0' }); await sleep(300);
  for (const sel of ['.snav .langto', '.snav .links a', '.under-strip a.link', '.site-foot .mail']) {
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel); await sleep(150);
    const r0 = await p.$eval(sel, (e) => JSON.stringify(e.getBoundingClientRect()));
    await p.hover(sel); await sleep(500);
    const c = await p.evaluate((s) => ({ card: !!document.querySelector('#card.on, .card.on'), same: JSON.stringify(document.querySelector(s).getBoundingClientRect()) }), sel);
    ok(`hover ${sel}: no card, nothing moves`, !c.card && c.same === r0, JSON.stringify({ card: c.card }));
  }
  await p.mouse.move(2, 2);
  // the footer's Copy button, on every kind of page and the holding page: the address itself, said in the button and to a screen reader
  const press = async (o = {}) => { const c = o.hold ? '.mail button' : '.site-foot .copy', st = o.hold ? '.mail [role=status]' : '.site-foot .mailrow [role=status]', a = o.hold ? '.mail a' : '.site-foot .mail';
    return p.evaluate(async (c, st, a, no) => { const b = document.querySelector(c), R = (e) => JSON.stringify(e.getBoundingClientRect()); b.scrollIntoView({ block: 'center', behavior: 'instant' });
      await navigator.clipboard.writeText('-'); if (no) navigator.clipboard.writeText = () => Promise.reject(new Error('no'));
      const r = b.getBoundingClientRect(), at = R(document.querySelector(a)), was = b.textContent, name = b.getAttribute('aria-label'); getSelection().removeAllRanges(); b.click(); await new Promise((q) => setTimeout(q, 150));
      const o = { was, name, now: b.textContent, said: document.querySelector(st).textContent, moved: at !== R(document.querySelector(a)), grew: b.getBoundingClientRect().width - r.width, tall: r.height >= 44 && r.width >= 44, picked: getSelection().toString() };
      await new Promise((q) => setTimeout(q, 1600)); return { ...o, clip: await navigator.clipboard.readText(), back: b.textContent, quiet: document.querySelector(st).textContent }; }, c, st, a, o.no); };
  const MAIL = 'seanpark1107@gmail.com';
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) { await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
    for (const path of ['/', '/work/sola/', '/about/', '/ko/', '/ko/work/baze/', '/404.html', '/under-construction/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.bringToFront(); const ko = path.startsWith('/ko/'), hold = path === '/under-construction/', T = ko ? ['복사', '메일 주소 복사', '복사됨', '메일 주소를 복사했어요', '선택됨'] : ['Copy', 'Copy the email address', 'Copied', 'Email address copied', 'Selected'];
      const r = await press({ hold }); ok(`mail ${w} ${path}: Copy copies the address, says so, and nothing beside it moves`, r.clip === MAIL && r.was === T[0] && r.name === T[1] && r.now === T[2] && r.said === T[3] && r.back === T[0] && !r.quiet && !r.moved && r.tall, JSON.stringify(r));
      if (w > 1000 && !path.startsWith('/w')) { const n = await press({ hold, no: true }); ok(`mail ${path}: when the browser won't copy, the address is selected instead, and it says that`, n.picked.replace(/\s/g, '') === MAIL && n.now === T[4] && n.said.length > 8 && n.said !== T[3], JSON.stringify(n)); }
    } }
  await p.setViewport({ width: 1440, height: 900 });
  // at every width from 320 to 540, at the usual text size and at 125%: Copied and Selected take the room Copy had, so no button moves and no page grows.
  // The page sits in a frame that gets narrower a pixel at a time, which is quick enough to try them all
  for (const size of [16, 20]) { const ctx = await launch(`--blink-settings=defaultFontSize=${size}`), s = await mk({ w: 700, h: 900, ctx }); await s.goto(B + '/about/', { waitUntil: 'load' });
    for (const path of ['/under-construction/', '/404.html', '/', '/ko/']) { const r = await s.evaluate(async (path) => {
      document.body.innerHTML = '<iframe style="border:0;height:900px"></iframe>'; const f = document.querySelector('iframe'); await new Promise((q) => { f.onload = q; f.src = path + '?still=1'; });
      const W = f.contentWindow, d = f.contentDocument; await d.fonts.ready; await new Promise((q) => setTimeout(q, 400)); const b = d.querySelector('.mail button, .site-foot .copy'), bad = [], words = {}; let no = false, wraps = 0;
      Object.defineProperty(W.navigator, 'clipboard', { configurable: true, value: { writeText: () => (no ? Promise.reject(new Error('no')) : Promise.resolve()) } });
      // from the footer's top: on the home a drawing above it saves room for its taller state, a frame after the width changes
      const foot = d.querySelector('.site-foot'); const all = () => { const o = []; for (let w = 320; w <= 540; w++) { f.style.width = w + 'px'; const q = b.getBoundingClientRect(), y = foot ? foot.getBoundingClientRect().top : -W.scrollY; o.push([q.left, q.top - y, q.width, q.height, foot ? foot.offsetHeight : d.documentElement.scrollHeight, b.scrollWidth > b.clientWidth].map((x) => Math.round(+x * 10) / 10).join()); } return o; };
      const say = async (n) => { no = n; b.click(); await new Promise((q) => setTimeout(q, 30)); return b.textContent; };
      const was = all(); wraps = new Set(was.map((x) => x.split(',')[0])).size;
      for (const n of [false, true]) { words[await say(n)] = 1; const now = all(); if (b.textContent !== Object.keys(words).at(-1)) bad.push('the word went back before the measuring ended'); now.forEach((x, i) => { if (x !== was[i]) bad.push([320 + i, n ? 'refused' : 'copied', was[i], '->', x].join(' ')); }); }
      return { n: was.length, wraps, words: Object.keys(words), fs: getComputedStyle(b).fontSize, lang: d.documentElement.lang, bad: bad.length, first: bad.slice(0, 4) }; }, path);
      ok(`mail, text at ${size}px, ${path}: pressing Copy moves nothing at any width from 320 to 540, copied or refused`, r.n === 221 && r.words.length === 2 && !r.bad, JSON.stringify(r)); }
    await ctx.close(); }
  // keyboard: the skip link first, then every stop shows a focus ring. The film on the way has a play button in English, where it waits, and a stop button in Korean, where it plays
  for (const [url, film] of [['/ko/', 'BUTTON.clip-b'], ['/', 'A.vplay']]) {
    await p.goto(B + url, { waitUntil: 'networkidle0' }); await sleep(300);
    const seen = [];
    for (let i = 0; i < 21; i++) {
      await p.keyboard.press('Tab'); await sleep(120);
      seen.push(await p.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${a.tagName}${a.id ? '#' + a.id : ''}${a.className ? '.' + String(a.className).split(' ')[0] : ''}:${(a.textContent || '').trim().slice(0, 14)}:${(cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' ? 'ring' : 'NORING'}`; }));
    }
    ok(`keyboard ${url}: the skip link comes first`, /^A\.skip/.test(seen[0]), seen[0]);
    ok(`keyboard ${url}: every stop shows a focus ring`, seen.every((s) => s.endsWith('ring') && !s.endsWith('NORING')), seen.join(' > '));
    ok(`keyboard ${url}: a film’s button and the picture that opens at full size are stops`, seen.some((s) => s.startsWith(film)) && seen.some((s) => s.startsWith('A.zoom')), seen.join(' > '));
  }
  // Enter on the link of a story opens the piece
  await p.evaluate(() => document.querySelector('#writing .story .links a').focus()); await sleep(200);
  await p.keyboard.press('Enter'); await sleep(1000);
  ok('keyboard: Enter on the link of a story opens the piece', /\/work\/(?!baze)[a-z-]+\/$/.test(p.url()), p.url());
  await p.close();
};
