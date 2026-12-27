import fs from 'node:fs';
import { B, EN, KO, ROOT, sleep, browser, ok, mk, audit, penLines } from '../helpers.mjs';

// The library (/library/): it shows every part of the site, it's drawn from the pages themselves, and nobody finds it by accident
const AT = ['/library/', '/ko/library/'];
// names on the pages with nothing of their own to look at
const PLAIN = { 'en-only': 'which language a line is for' };

export default async () => {
  // out of the way: gated, noindex, and in no menu, sitemap, feed or llms.txt
  const ctx = await browser.createBrowserContext(), q = await ctx.newPage();
  for (const path of [...AT, '/library/menu/', '/library/tried/glance/']) { await q.goto(B + path).catch(() => {}); await sleep(1000); ok(`library: ${path} is gated`, q.url().endsWith('/under-construction/'), q.url()); }
  await ctx.close();
  for (const f of ['/sitemap.xml', '/rss.xml', '/llms.txt', '/llms-full.txt', '/robots.txt']) ok(`library: not in ${f}`, !(await (await fetch(B + f)).text()).includes('/library'));

  const p = await mk();
  const names = (path) => p.evaluate(async (path) => {
    const d = new DOMParser().parseFromString(await (await fetch(path)).text(), 'text/html');
    return { classes: [...new Set([...d.querySelectorAll('body [class]')].flatMap((e) => [...e.classList]))], links: [...d.querySelectorAll('a[href*="/library"]')].length, robots: d.querySelector('meta[name=robots]')?.content };
  }, path);
  await p.goto(B + '/library/', { waitUntil: 'load' });
  for (const path of [...AT, '/library/menu/', '/library/tried/glance/']) ok(`library: ${path} is noindex`, /noindex/.test((await names(path)).robots));

  // everything is in it: each file in src/components, and each class name on a real page
  const files = fs.readdirSync(ROOT + 'src/components').map((f) => f.replace('.astro', ''));
  const src = await p.$$eval('[data-src]', (e) => e.flatMap((x) => x.dataset.src.split(' ')));
  ok('library: shows every component in src/components', files.every((f) => src.includes(f)) && !(await p.$('[data-missing]')), files.filter((f) => !src.includes(f)).join(', '));
  ok('library: names no component that is gone', src.every((f) => files.includes(f)), src.filter((f) => !files.includes(f)).join(', '));
  for (const [lib, pages] of [['/library/', [...EN, '/404.html']], ['/ko/library/', KO]]) {
    const has = new Set((await names(lib)).classes), left = {}; let linked = 0;
    for (const path of pages) { const n = await names(path); linked += n.links; for (const c of n.classes) if (!has.has(c) && !(c in PLAIN)) (left[c] ??= []).push(path); }
    ok(`library: ${lib} shows every class name its pages use`, !Object.keys(left).length, Object.entries(left).map(([c, at]) => `.${c} (${at.slice(0, 2).join(' ')})`).join(', '));
    ok(`library: no page links to ${lib}`, linked === 0, String(linked));
  }

  for (const path of AT) for (const [w, h, mobile] of [[390, 844, true], [820, 1100, true], [1440, 900, false]]) {
    const at = `library: ${path} at ${w}`, r = await mk({ w, h, mobile });
    await r.goto(B + path, { waitUntil: 'load' });
    await r.evaluate(() => document.querySelectorAll('[loading=lazy]').forEach((e) => { e.loading = 'eager'; }));
    // down the whole page, so every mark is drawn and every frame has measured itself
    await r.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .8) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 60)); } });
    await sleep(3000);
    const a = await r.evaluate(audit);
    ok(`${at}: nothing sticks out`, a.sw <= a.W && !a.n, JSON.stringify(a.over));
    const s = await r.evaluate(() => {
      const seen = (e) => e.getClientRects().length > 0, ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      return {
        parts: document.querySelectorAll('[data-part]').length,
        // a part with no sample says it isn't on this language's pages
        empty: [...document.querySelectorAll('#components [data-part]')].filter((x) => ![...x.querySelectorAll('.lib-stage, .lib-frame')].some((y) => seen(y) && y.getBoundingClientRect().height > 8) && !/Not on the/.test(x.textContent)).map((x) => x.id),
        none: [...document.querySelectorAll('#components [data-part]')].filter((x) => /Not on the/.test(x.textContent)).map((x) => x.id),
        index: [...document.querySelectorAll('.lib-index a')].filter((x) => !document.getElementById(x.hash.slice(1))).map((x) => x.hash),
        twice: ids.filter((x, i) => ids.indexOf(x) !== i),
        variants: document.querySelectorAll('[data-variant]').length,
        said: [...document.querySelectorAll('[data-pens]')].reduce((n, x) => n + +x.dataset.pens, 0),
        // a note is type; every other mark is a drawing
        bare: [...document.querySelectorAll('[data-variant]')].filter((x) => !/^note-/.test(x.dataset.variant) && ![...x.querySelectorAll('svg.pen path')].some((l) => l.getAttribute('d')?.length > 20)).map((x) => x.dataset.variant),
        // every mark on a sample or an example is one from the list, and every example has some
        unknown: [...new Set([...document.querySelectorAll('.lib-pens [data-pen]')].flatMap((x) => x.dataset.pen.split(' ')))].filter((k) => !document.querySelector(`[data-variant="${k}"]`)),
        plain: [...document.querySelectorAll('[data-example]')].filter((x) => !x.querySelector('svg.pen path[d]')).length,
        undrawn: [...document.querySelectorAll('#components [data-pen]')].filter((x) => !x.querySelector('svg.pen path[d]')).length, sampled: document.querySelectorAll('#components [data-pen]').length,
        old: document.querySelectorAll('[data-old] a').length,
        frames: [...document.querySelectorAll('.lib-frame')].filter(seen).filter((f) => { const b = f.contentDocument?.querySelector('.lib-only'); return 'fit' in f.dataset && (!b || Math.abs(b.getBoundingClientRect().height - f.clientHeight) > 2 || f.contentDocument.documentElement.scrollWidth > f.clientWidth); }).map((f) => `${f.getAttribute('src')} ${f.clientHeight}`),
        pics: [...document.querySelectorAll('.lib img')].filter((i) => seen(i) && i.complete && !i.naturalWidth).map((i) => i.src),
      };
    });
    ok(`${at}: every part renders`, s.parts > 60 && !s.empty.length, `${s.parts} ${s.empty.join(', ')}`);
    ok(`${at}: only the language switch is missing in Korean`, s.none.join() === (path === '/library/' ? '' : 'language'), s.none.join(', '));
    ok(`${at}: every link in the index lands`, !s.index.length, s.index.join(', '));
    ok(`${at}: no id twice`, !s.twice.length, s.twice.join(', '));
    ok(`${at}: all ${s.said} annotations are drawn`, s.variants === s.said && s.said > 0 && !s.bare.length, `${s.variants} ${s.bare.join(', ')}`);
    ok(`${at}: the marked-up examples are marked, with drawings from the list`, !s.plain && !s.unknown.length, `${s.plain} ${s.unknown.join(', ')}`);
    ok(`${at}: the marks on the parts are drawn`, s.sampled >= 7 && !s.undrawn, `${s.undrawn} of ${s.sampled}`);
    const l = await r.evaluate(penLines);
    ok(`${at}: every arrow and connector starts and ends at the two things it joins`, l.n >= 9 && l.drawn === l.n && !l.off.length, JSON.stringify(l));
    // a frame above gets taller, or a picture arrives: the lines go where their words go
    const moved = await r.evaluate((f) => { const d = document.createElement('div'); d.style.height = '777px'; document.querySelector('.lib').prepend(d); const x = (0, eval)(`(${f})`)(); d.remove(); return x; }, penLines.toString());
    ok(`${at}: they stay there when the page above them grows`, moved.drawn === l.n && !moved.off.length, JSON.stringify(moved));
    ok(`${at}: the marks in use today link to their pages`, s.old >= 3, String(s.old));
    ok(`${at}: every frame is as tall as what's in it`, !s.frames.length, s.frames.join(', '));
    ok(`${at}: every picture loads`, !s.pics.length, s.pics.join(', '));
    if (w === 1440 && path === '/library/') {
      const st = await r.evaluate(() => {
        const g = (sel) => getComputedStyle(document.querySelector(sel)), one = (c, x) => g(`#links .${x}${c}`);
        return { hover: one('.ps-hover', 'action').backgroundColor !== one(':not(.ps-hover, .ps-focus, .ps-press)', 'action').backgroundColor, link: one('.ps-hover', 'link').textDecorationThickness, focus: one('.ps-focus', 'action').outlineStyle };
      });
      ok('library: hover and focus show', st.hover && st.link === '2px' && st.focus === 'solid', JSON.stringify(st));
      const used = await r.$$eval('.lib-used a[data-used]', (x) => [...new Set(x.map((y) => y.href))]), bad = [];
      for (const u of used) if ((await fetch(u)).status !== 200) bad.push(u);
      ok('library: where it’s used links to real pages', used.length > 10 && !bad.length, bad.join(', '));
      // the open viewer in its frame is only a picture, and a click with a modifier key stays the browser's
      const fr = await r.evaluate(async () => {
        const v = document.querySelector('.lib-frame[src*=viewer]'), dlg = v.contentDocument.querySelector('dialog[open]'), at = document.activeElement?.tagName;
        const links = document.querySelector('.lib-frame[src*="/rows/"]'), w = links.contentWindow, a = links.contentDocument.querySelector('a[href^="/"]'), was = [];
        w.addEventListener('click', (e) => { was.push(e.defaultPrevented); e.preventDefault(); });
        for (const k of ['ctrlKey', 'metaKey', 'shiftKey']) a.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, [k]: true }));
        return { open: !!dlg, at, was, here: location.pathname };
      });
      ok('library: the open viewer leaves the keyboard on the page', fr.open && fr.at === 'BODY', JSON.stringify(fr));
      ok('library: Ctrl, Cmd or Shift and a click on a link in a frame is the browser’s', fr.was.join() === 'false,false,false' && fr.here === '/library/', JSON.stringify(fr));
      // Replay draws again
      ok('library: Replay draws the marks again', await r.evaluate(async () => {
        const b = document.querySelector('#pen-underline [data-replay]'); b.scrollIntoView({ block: 'center' }); await new Promise((f) => setTimeout(f, 500));
        const d = () => [...document.querySelectorAll('#pen-underline svg.pen path')].reduce((n, x) => n + (x.getAttribute('d')?.length || 0), 0), full = d(); b.click(); await new Promise((f) => setTimeout(f, 80)); const mid = d(); await new Promise((f) => setTimeout(f, 2500));
        return mid < full && Math.abs(d() - full) < full * .02;
      }));
    }
    if (w === 1440 && path === '/library/') {
      // a window that changes size while the lines are being drawn
      await r.evaluate(() => document.querySelector('#pen-arrow [data-replay]').scrollIntoView({ block: 'start' })); await sleep(600);
      await r.evaluate(() => document.querySelector('#pen-arrow [data-replay]').click()); await sleep(120);
      await r.setViewport({ width: 1100, height: 900 }); await sleep(2500);
      const z = await r.evaluate(penLines);
      ok('library: a resize while a mark is drawn still ends with it in place', z.drawn === z.n && !z.off.length, JSON.stringify(z));
    }
    await r.close();
  }
  await p.close();
};
