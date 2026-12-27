import { B, sleep, ok, mk } from '../helpers.mjs';

// The extra passes (2026-12-24): what the first look at the reels missed. Things that ran into each other, the 404 and the holding page
export default async () => {
  const open = async (path, w, h, mobile = false) => { const p = await mk({ w, h, mobile }); await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); return p; };
  for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, false], [390, 844, true], [360, 740, true], [320, 640, true]]) for (const L of ['', '/ko']) {
    const tag = `passes ${w} ${L || '/en'}`;
    let p = await open(L + '/writing/redesign-skill/', w, h, mobile);
    const cp = await p.evaluate(async () => { const pre = document.querySelector('.prose pre'), c = pre.querySelector('code'), b = pre.querySelector('.cp'), R = (e) => e.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(c);
      const lines = [...rg.getClientRects()], at = c.textContent.indexOf('--skill'), tw = document.createTreeWalker(c, 4); let n, whole = 0; while ((n = tw.nextNode())) { const k = n.data.indexOf('--skill'); if (k >= 0) { const q = document.createRange(); q.setStart(n, k); q.setEnd(n, k + 7); whole = new Set([...q.getClientRects()].map((x) => Math.round(x.top))).size; } }
      const o = { flag: at < 0 ? 0 : whole, under: R(b).top - R(c).bottom, gap: R(b).left - Math.max(...lines.map((r) => r.right)), pre: pre.scrollWidth - pre.clientWidth, code: c.scrollWidth - c.clientWidth, h: R(pre).height, hit: parseFloat(getComputedStyle(b, '::after').height), stop: pre.tabIndex };
      b.click(); await new Promise((r) => setTimeout(r, 150)); return { ...o, grew: R(pre).height - o.h, wide: R(b).right - R(pre).right }; });
    ok(`${tag}: Copy has its own column, the whole command shows, and "Copied" doesn't move it`, (cp.gap >= 8 || cp.under >= 8) && (w < 360 || cp.flag === 1) && cp.pre <= 0 && cp.code <= 0 && cp.hit >= 44 && cp.grew === 0 && cp.wide <= 0 && cp.stop === -1, JSON.stringify(cp));
    const cl = await p.evaluate(async () => { const c = document.querySelector('[data-copylink]'), r = c.nextElementSibling, x = () => r.getBoundingClientRect().left, was = x(), label = c.textContent; c.click(); await new Promise((q) => setTimeout(q, 150)); return { moved: x() - was, swapped: c.textContent !== label, said: c.textContent }; });
    ok(`${tag}: "Copied" on Copy link leaves RSS where it is`, cl.swapped && (cl.said.includes('⌘') || Math.abs(cl.moved) < .5), JSON.stringify(cl));
    const bq = await p.evaluate(() => [...document.querySelectorAll('.prose > blockquote')].map((e) => { const a = e.querySelector('p'), c = getComputedStyle(e), m = (x) => getComputedStyle(a, x).content.replace(/"/g, ''); return { t: a.textContent, marks: m('::before') + m('::after'), size: getComputedStyle(a).fontSize === getComputedStyle(e.nextElementSibling).fontSize, own: c.backgroundColor === 'rgb(243, 243, 243)', left: Math.round(e.getBoundingClientRect().left - e.nextElementSibling.getBoundingClientRect().left), right: e.getBoundingClientRect().right <= innerWidth - 19 }; }));
    ok(`${tag}: the two messages are set as messages: his words, in quote marks, at the text's size, in a box of their own`, bq.map((x) => x.t).join('|') === 'I didn’t want a PR yet. Close that. Show me your usual redesigned prototype designs.|Did you really run my redesign skill?' && bq.every((x) => x.marks === '“”' && x.size && x.own && x.left === 0 && x.right), JSON.stringify(bq));
    const px = await p.evaluate(() => [...document.querySelectorAll('.prose .px i span')].map((s) => { const r = document.createRange(); r.selectNodeContents(s); return Math.round(s.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom); }));
    ok(`${tag}: the header labels sit above their line`, px.length === 2 && px.every((n) => n >= 1), px.join());
    await p.close();
    p = await open(L + '/writing/data-model/', w, h, mobile);
    const g = await p.evaluate(() => { const s = document.querySelector('.crrud .scroll'), ths = [...s.querySelectorAll('th')]; s.focus(); return { focus: document.activeElement === s, name: s.getAttribute('aria-label'), role: s.getAttribute('role'), bad: ths.filter((t) => !t.textContent.trim() || !t.scope).length, over: s.scrollWidth - s.clientWidth, cap: !!document.querySelector('.crrud > figcaption') }; });
    if (g.over > 0) { for (let i = 0; i < 3; i++) { await p.keyboard.press('ArrowRight'); await sleep(200); } g.moved = await p.evaluate(() => document.querySelector('.crrud .scroll').scrollLeft); }
    ok(`${tag}: the table's cells are all named, and the keyboard scrolls it where it's wider than the screen`, g.focus && g.name && g.role === 'region' && g.bad === 0 && g.cap && (g.over <= 0 || g.moved > 0), JSON.stringify(g));
    // the "?" is what the piece is about: on the screen without scrolling at every width, under its own column's name, its row's name level with it or over it
    const gr = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(), ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, t = document.querySelector('.crrud table'), box = R(t.parentElement), q = ink(t.querySelector('.gap')), heads = [...t.querySelectorAll('thead th')].slice(1).map(ink), bad = [];
      for (const tr of t.querySelectorAll('tbody tr:not(.grp)')) { const th = ink(tr.querySelector('th')), td = [...tr.querySelectorAll('td')]; td.forEach((c, i) => { if (!c.matches('.gap') && Math.abs(ink(c).left - heads[i].left) > 1) bad.push(c.textContent + ' is off its column'); if (i < 4 && ink(c).right > heads[i + 1].left - 6) bad.push(c.textContent + ' runs into the next'); if (c.matches('.gap')) { const a = c.getBoundingClientRect(), k = ink(c); if (Math.abs(a.top + a.bottom - k.top - k.bottom) > 6) bad.push('? is not in the middle of its box'); return; } if (innerWidth < 768 ? ink(c).top < th.bottom - 2 : Math.abs(ink(c).top - th.top) > 1) bad.push(tr.textContent.slice(0, 20) + ' is not level'); }); }
      const g = R(t.querySelector('.gap')); return { bad, q: [q.left - box.left, box.right - q.right], under: g.left <= heads[2].left + 1 && g.right >= heads[2].left + 20 }; });
    ok(`${tag}: the question mark shows without scrolling, under its column, and every cell keeps its place`, !gr.bad.length && gr.q[0] > 0 && gr.q[1] > 0 && gr.under && (w < 360 || g.over <= 0), JSON.stringify([gr, g.over]));
    // still a table to a screen reader, whatever its layout: what the browser itself hands over
    const cdp = await p.createCDPSession(); await cdp.send('Accessibility.enable'); const { nodes } = await cdp.send('Accessibility.getFullAXTree'), role = (n) => n.role?.value, by = new Map(nodes.map((n) => [n.nodeId, n])), under = (n) => (n.childIds || []).flatMap((i) => { const c = by.get(i); return c ? [c, ...under(c)] : []; });
    const tb = nodes.find((n) => role(n) === 'table'), all = tb ? under(tb) : [], rows = all.filter((n) => role(n) === 'row'), says = rows.map((x) => under(x).filter((n) => /^(cell|gridcell|rowheader|columnheader)$/.test(role(n))).map((n) => [role(n), n.name?.value || '']));
    const qr = says.find((x) => x.some((c) => c[1] === '?')) || [];
    ok(`${tag}: a screen reader gets a table: 14 rows, a name for each, and "?" as the third answer in its row`, rows.length === 14 && says[0].filter((c) => c[0] === 'columnheader').length === 6 && says.filter((x) => x.length === 6 && x[0][0] === 'rowheader' && x[0][1]).length === 11 && qr.length === 6 && qr[3][1] === '?' && qr[0][1] === (L ? '사용자가 곡을 좋아함' : 'User likes Track'), JSON.stringify([rows.length, says[0], qr]));
    await p.close();
    p = await open(L + '/writing/the-sheet/', w, h, mobile);
    const sh = await p.evaluate(() => { const li = [...document.querySelectorAll('.prose .flow li')], ol = li[0].parentElement.getBoundingClientRect(), arrow = (e) => getComputedStyle(e, '::after').content.includes('→');
      const ends = li.filter((e, i) => arrow(e) && li[i + 1] && Math.abs(li[i + 1].getBoundingClientRect().top - e.getBoundingClientRect().top) > 4).length;
      const t = [...document.querySelectorAll('.prose .rules time')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size + (e.scrollWidth > e.clientWidth + 1 ? 10 : 0); });
      return { n: li.length, out: li.filter((e) => e.getBoundingClientRect().right > ol.right + 1).length, ends, t }; });
    ok(`${tag}: the statuses keep their arrows between neighbours, and every date is on one line`, sh.n === 6 && sh.out === 0 && sh.ends === 0 && sh.t.length > 0 && sh.t.every((n) => n === 1), JSON.stringify(sh));
    await p.close();
    // GitHub Pages serves 404.html at the missing path itself, so its script reads the language from there
    p = await mk({ w, h, mobile }); const html = await (await fetch(B + '/404.html')).text();
    await p.setRequestInterception(true); p.on('request', (r) => (r.url().endsWith('/nope/') ? r.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: html }) : r.continue()));
    await p.goto(B + L + '/nope/', { waitUntil: 'networkidle0' });
    const nf = await p.evaluate(() => { const a = document.querySelector('.nf a'), h1 = document.querySelector('.nf h1'); return { left: Math.round(a.getBoundingClientRect().left - h1.getBoundingClientRect().left), one: a.getClientRects().length === 1 && a.getBoundingClientRect().height < 50, foot: document.querySelector('.site-foot').innerText, fs: parseFloat(getComputedStyle(h1).fontSize), mail: parseFloat(getComputedStyle(document.querySelector('.site-foot .mail')).fontSize) }; });
    ok(`${tag}: the 404's link isn't squeezed to the edge, its title is title size and its footer is in the page's language`, (w > 767 ? nf.left > 100 : Math.abs(nf.left) <= 1) && nf.one && nf.fs === nf.mail && (L ? /달/.test(nf.foot) && !/Tell me|Built by|Tonight/.test(nf.foot) : /Built by hand/.test(nf.foot)), JSON.stringify(nf));
    await p.close();
  }
  for (const L of ['', '/ko']) {
    let p = await open(L + '/', 768, 1024); const home = await p.evaluate(() => { const f = (s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize), t = document.querySelector('.wb .tone-design .t-pen'), s = t.querySelector('span'), c = (e) => getComputedStyle(e).backgroundColor; return { h1: f('h1'), h2: f('#h-work'), box: c(t), line: c(s), over: document.documentElement.scrollWidth - innerWidth }; });
    ok(`passes 768 ${L || '/en'}: the highlighter follows the words, not the box around them`, home.box === 'rgba(0, 0, 0, 0)' && home.line !== 'rgba(0, 0, 0, 0)' && home.over <= 0, JSON.stringify(home));
    await p.close();
    p = await open(L + '/about/', 768, 1024); const ab = await p.evaluate(() => ['h1', 'main h2'].map((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize)));
    ok(`passes 768 ${L || '/en'}: hello > title > section heading`, home.h1 > ab[0] && ab[0] > ab[1], [home.h1, ...ab].join(' > '));
    await p.close();
    p = await open(L + '/work/baze/', 1440, 900); ok(`passes ${L || '/en'}: the mock's model button doesn't promise a listbox`, await p.evaluate(() => { const b = document.querySelector('.mbtn'); return !b.hasAttribute('aria-haspopup') && b.hasAttribute('aria-expanded'); })); await p.close();
    p = await open(L + '/writing/palette/', 1440, 900); const im = await p.evaluate(async () => { const i = document.querySelector('img[src*="/palette/baze-co"]'), f = new Image(); f.src = i.src; await f.decode(); return [f.naturalWidth, f.naturalHeight, i.width / i.height]; }); ok(`passes ${L || '/en'}: the baze.co picture is a sharp one, twice the pixels it's drawn at on the page`, im[0] >= 2600 && Math.abs(im[2] - 1.6) < .01, im.join()); await p.close();
  }
  for (const [w, h, mobile] of [[1440, 900, false], [768, 1024, false], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }), out = []; p.on('request', (r) => { if (!r.url().startsWith(B) && !/cloudflareinsights|goatcounter|googletagmanager/.test(r.url())) out.push(r.url()); });
    await p.goto(B + '/under-construction/', { waitUntil: 'networkidle0' });
    const u = await p.evaluate(async () => { await document.fonts.ready; const c = getComputedStyle(document.body), h1 = document.querySelector('h1'), t = document.querySelector('main p'); return { bg: c.backgroundColor, host: document.fonts.check('600 40px "Host Grotesk"') && /Host Grotesk/.test(c.fontFamily), over: document.documentElement.scrollWidth - innerWidth, fs: parseFloat(getComputedStyle(h1).fontSize), left: Math.round(t.getBoundingClientRect().left - h1.getBoundingClientRect().left), tall: document.documentElement.scrollHeight - innerHeight, anim: document.getAnimations().map((a) => [a.animationName, a.effect.getComputedTiming()]).filter(([n, t]) => !/^(draw|turn)$/.test(n) || t.iterations !== 1 || t.endTime > 2100).length, theme: document.querySelector('meta[name=theme-color]')?.content,
      loose: [...document.body.children].filter((e) => !e.matches('header, main, footer, script, style')).length, marks: ['header', 'main', 'footer'].map((t) => document.querySelectorAll('body > ' + t).length).join() }; });
    ok(`passes ${w}: everything on the holding page is inside a landmark`, u.loose === 0 && u.marks === '1,1,1', JSON.stringify(u));
    ok(`passes ${w}: the holding page wears the site's look, from this site only, and nothing moves but the pen, once`, u.bg === 'rgb(255, 255, 255)' && u.host && u.over <= 0 && u.tall <= 0 && u.anim === 0 && u.theme === '#ffffff' && out.length === 0 && (w === 1440 ? Math.abs(u.fs - 48) < .1 : u.fs >= 26) && (w > 767 ? u.left > 100 : u.left === 0), JSON.stringify({ ...u, out }));
    await p.close();
  }
};
