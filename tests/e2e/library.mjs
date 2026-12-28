import fs from 'node:fs';
import { B, EN, KO, LISTED, OUT, ROOT, sleep, browser, ok, mk, audit, penLines } from '../helpers.mjs';

// The library (/library/): it shows every part of the site, it's drawn from the pages themselves, and nothing leads to it but one link in the footer
const AT = ['/library/', '/ko/library/'];
// names on the pages with nothing of their own to look at
const PLAIN = { 'en-only': 'which language a line is for' };

// a piece with no body yet isn't on the site, so its parts aren't in the library
const done = (path) => !/\/work\/(?!baze)./.test(path) || LISTED.includes(path.split('/').at(-2));

export default async () => {
  // out of the way: gated, noindex, and in no menu, sitemap, feed or llms.txt
  const ctx = await browser.createBrowserContext(), q = await ctx.newPage();
  for (const path of [...AT, '/library/menu/', '/library/tried/glance/']) { await q.goto(B + path).catch(() => {}); await sleep(1000); ok(`library: ${path} is gated`, q.url().endsWith('/under-construction/'), q.url()); }
  await ctx.close();
  for (const f of ['/sitemap.xml', '/rss.xml', '/llms.txt', '/llms-full.txt', '/robots.txt']) ok(`library: not in ${f}`, !(await (await fetch(B + f)).text()).includes('/library'));

  const p = await mk();
  const names = (path) => p.evaluate(async (path) => {
    const d = new DOMParser().parseFromString(await (await fetch(path)).text(), 'text/html');
    return { classes: [...new Set([...d.querySelectorAll('body [class]')].flatMap((e) => [...e.classList]))], links: [...d.querySelectorAll('a[href*="/library"]')].map((a) => `${a.closest('.site-foot .foot') ? 'footer' : 'elsewhere'} ${a.getAttribute('href')}`).join(', '), robots: d.querySelector('meta[name=robots]')?.content };
  }, path);
  await p.goto(B + '/library/', { waitUntil: 'load' });
  for (const path of [...AT, '/library/menu/', '/library/tried/glance/']) ok(`library: ${path} is noindex`, /noindex/.test((await names(path)).robots));

  // everything is in it: each file in src/components, and each class name on a real page
  const files = fs.readdirSync(ROOT + 'src/components').map((f) => f.replace('.astro', ''));
  const src = await p.$$eval('[data-src]', (e) => e.flatMap((x) => x.dataset.src.split(' ')));
  ok('library: shows every component in src/components', files.every((f) => src.includes(f)) && !(await p.$('[data-missing]')), files.filter((f) => !src.includes(f)).join(', '));
  ok('library: names no component that is gone', src.every((f) => files.includes(f)), src.filter((f) => !files.includes(f)).join(', '));
  for (const [lib, pages] of [['/library/', [...EN.filter(done), '/404.html']], ['/ko/library/', KO.filter(done)]]) {
    const has = new Set((await names(lib)).classes), left = {}, linked = [];
    for (const path of pages) { const n = await names(path); if (n.links !== `footer ${lib}`) linked.push(`${path} ${n.links || 'none'}`); for (const c of n.classes) if (!has.has(c) && !(c in PLAIN)) (left[c] ??= []).push(path); }
    ok(`library: ${lib} shows every class name its pages use`, !Object.keys(left).length, Object.entries(left).map(([c, at]) => `.${c} (${at.slice(0, 2).join(' ')})`).join(', '));
    ok(`library: every page links to ${lib} once, in the footer`, !linked.length, linked.join('; '));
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
    ok(`${at}: the marks on the parts are drawn`, s.sampled >= 4 && !s.undrawn, `${s.undrawn} of ${s.sampled}`);
    const l = await r.evaluate(penLines);
    ok(`${at}: every arrow and connector starts and ends at the two things it joins`, l.n >= 9 && l.drawn === l.n && !l.off.length, JSON.stringify(l));
    // a frame above gets taller, or a picture arrives: the lines go where their words go
    const moved = await r.evaluate((f) => { const d = document.createElement('div'); d.style.height = '777px'; document.querySelector('.lib').prepend(d); const x = (0, eval)(`(${f})`)(); d.remove(); return x; }, penLines.toString());
    ok(`${at}: they stay there when the page above them grows`, moved.drawn === l.n && !moved.off.length, JSON.stringify(moved));
    ok(`${at}: the marks in use today link to their pages`, s.old >= 2, String(s.old));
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
      ok('library: where it’s used links to real pages', used.length >= 8 && !bad.length, bad.join(', '));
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
  ok('library: the holding page has no link to it', (await names('/under-construction/')).links === '');
  await p.close();
  await nav();
  await own();
  await arrive();
};

// (in the page) how far a part is under the bar
const gap = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top - document.querySelector('.lib-bar').getBoundingClientRect().bottom);

// Right after a jump, your own scrolling wins: a key that scrolls, and a wheel over a sample's frame, which only the frame hears
async function own() {
  const r = await mk(), jump = (id) => r.evaluate((x) => document.querySelector(`.lib-all a[href="#${x}"]`).click(), id);
  await r.goto(B + '/library/', { waitUntil: 'load' }); await jump('mock'); await sleep(2000);
  const bad = [];
  for (const key of ['PageDown', 'PageUp', 'End', 'Home', 'Space', 'ArrowDown']) for (const ms of [60, 150, 250]) {
    await jump('colors'); await sleep(500); await jump('mock'); await sleep(ms); await r.keyboard.press(key); await sleep(700);
    const g = await r.evaluate(gap, 'mock'); if (Math.abs(g - 24) < (key === 'ArrowDown' ? 20 : 200)) bad.push(`${key} at ${ms}: ${g}`);
  }
  ok('library nav: a key that scrolls works right after a jump', !bad.length, bad.join(', '));
  // the parts whose own frame is on the screen after the jump
  const parts = await r.evaluate(() => [...document.querySelectorAll('.lib-frame:not([inert])')].filter((f) => f.getClientRects().length).map((f) => [f, f.closest('[data-part]')]).filter(([f, s]) => s && f === s.querySelector('.lib-frame') && f.getBoundingClientRect().top - s.getBoundingClientRect().top < 500 && f.clientHeight > 60).map(([, s]) => s.id).filter((id) => id && document.querySelector(`.lib-all a[href="#${id}"]`)));
  const wheel = [];
  for (const id of parts.slice(0, 4)) {
    await jump(id); await sleep(1500);
    for (const ms of [60, 150, 250]) {
      await jump('basics'); await sleep(500); await jump(id); await sleep(ms);
      const at = await r.evaluate((x) => { const b = document.querySelector(`#${x} .lib-frame`).getBoundingClientRect(), y = Math.min(b.top + 40, innerHeight - 20); return { x: b.left + b.width / 2, y, on: document.elementFromPoint(b.left + b.width / 2, y)?.matches('.lib-frame') }; }, id);
      await r.mouse.move(at.x, at.y); await r.mouse.wheel({ deltaY: 400 }); await sleep(700);
      const g = await r.evaluate(gap, id); if (!at.on || g > -200) wheel.push(`${id} at ${ms}: ${g}${at.on ? '' : ' (no frame there)'}`);
    }
  }
  ok('library nav: so does the wheel over a sample’s frame', parts.length > 1 && !wheel.length, `${parts.length} ${wheel.join(', ')}`);
  await r.close();
}

// Arriving at a part, or coming Back, leaves the page to the browser and to you
async function arrive() {
  const r = await mk();
  await r.goto(B + '/library/#mock', { waitUntil: 'load' }); await sleep(700);
  await r.evaluate(() => document.getElementById('type').scrollIntoView()); await sleep(1000); const g = await r.evaluate(gap, 'type');
  ok('library nav: a scroll that isn’t a key or a wheel, like find in page, stays put soon after arriving', Math.abs(g - 24) <= 2, String(g));
  // two visits, each left at its own place: Back goes to the place of that visit
  const link = (sel) => r.evaluate((s) => document.querySelector(s).click(), sel), at = () => r.evaluate(() => Math.round(scrollY)), gone = () => r.waitForFunction(() => !document.querySelector('.lib-bar')), here = () => r.waitForFunction(() => document.querySelector('.lib-bar'));
  await r.goto(B + '/library/', { waitUntil: 'load' }); await sleep(500); await r.evaluate(() => scrollTo(0, 300)); await sleep(300);
  await link('header a[href="/about/"]'); await gone(); await sleep(500); await link('.site-foot a[href="/library/"]'); await here(); await sleep(500); await r.evaluate(() => scrollTo(0, 900)); await sleep(300);
  await link('header a[href="/about/"]'); await gone(); await sleep(500); await r.goBack(); await here(); await sleep(800); const second = await at();
  await r.goBack(); await gone(); await sleep(500); await r.goBack(); await here(); await sleep(800); const first = await at();
  ok('library nav: Back to each of two visits goes to that visit’s own place', Math.abs(first - 300) <= 2 && Math.abs(second - 900) <= 2, `${first}, ${second}`);
  await r.close();
  // frames that don't load
  const f = await mk(), threw = []; let cut = 0; f.on('pageerror', (e) => threw.push(e.message)); f.removeAllListeners('requestfailed');
  await f.setRequestInterception(true); f.on('request', (q) => { if (q.frame() !== f.mainFrame() && q.isNavigationRequest()) { cut++; q.abort('failed'); } else q.continue(); });
  await f.goto(B + '/library/#mock', { waitUntil: 'load' }); await sleep(1500);
  await f.evaluate(() => document.querySelector('.lib-all a[href="#colors"]').click()); await sleep(100); await f.keyboard.press('PageDown'); await sleep(700); const moved = await f.evaluate(gap, 'colors');
  ok('library nav: a frame that doesn’t load breaks nothing', cut > 0 && !threw.length && moved < -200, `${cut} ${moved} ${threw.slice(0, 2).join('; ')}`);
  await f.close();
}

// The bar: every part is one click away or one step from the next, it says which part you're in, and nothing hides under it
async function nav() {
  // (in the page) where things are: the part it says you're in, and how far the part in the address is under the bar
  const at = () => {
    const bar = document.querySelector('.lib-bar').getBoundingClientRect(), id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id), on = document.querySelector('.lib-all [aria-current]');
    return { id, now: document.querySelector('.lib-now').textContent, cur: on?.hash.slice(1) || '', group: document.querySelector('.lib-groups [aria-current]')?.hash.slice(1) || '', gap: el ? Math.round(el.getBoundingClientRect().top - bar.bottom) : null, stuck: Math.round(bar.top), over: document.documentElement.scrollWidth - innerWidth };
  };
  const frame = (r, ms = 80) => r.evaluate((ms) => new Promise((f) => setTimeout(() => requestAnimationFrame(f), ms)), ms);
  await Promise.all([['/library/', 1440, 900, false], ['/library/', 390, 844, true], ['/ko/library/', 820, 1100, true], ['/library/', 1024, 768, false], ['/ko/library/', 320, 640, true]].map(async ([path, w, h, mobile]) => {
    const t = `library nav: ${path} at ${w}`, ctx = await browser.createBrowserContext(), r = await mk({ w, h, mobile, ctx });
    await r.goto(B + path, { waitUntil: 'load' }); await sleep(500);
    const list = await r.evaluate(() => {
      const of = (n) => [...n.querySelectorAll('.lib-index a, a')].map((a) => a.getAttribute('href')), top = document.querySelector('#contents'), all = document.querySelector('.lib-all');
      const parts = [...document.querySelectorAll('.lib section[id][data-part], #used')].map((e) => `#${e.id}`);
      return { top: of(top), all: of(all), groups: of(document.querySelector('.lib-groups')), parts, first: document.querySelector('.lib-now').textContent, prev: document.querySelector('[data-step="-1"]').hasAttribute('href') };
    });
    ok(`${t}: the list has every part, the same as the list at the top`, list.parts.length > 60 && list.parts.every((x) => list.all.includes(x)) && list.all.join() === list.top.join(), list.parts.filter((x) => !list.all.includes(x)).join(', '));
    ok(`${t}: it starts at the contents, with nothing before them`, list.first === 'Contents' && !list.prev, JSON.stringify([list.first, list.prev]));
    // next, all the way down, while the frames load and grow; then previous, all the way up
    const walk = async (step) => {
      const seen = [], bad = [];
      for (let i = 0; i < 90; i++) {
        const more = await r.evaluate((s) => { const a = document.querySelector(`[data-step="${s}"]`); if (!a.hasAttribute('href')) return false; a.click(); return true; }, step); if (!more) break;
        await frame(r); const x = await r.evaluate(at); seen.push(`#${x.id}`);
        if (x.id !== 'contents' && (x.cur !== x.id || Math.abs(x.gap - 24) > 2 || x.stuck !== -1) || x.over > 0) bad.push(JSON.stringify(x));
      }
      return { seen, bad };
    };
    const down = await walk(1), up = await walk(-1);
    ok(`${t}: Next goes through every part in order, each under the bar and named in it`, down.seen.join() === list.parts.join() && !down.bad.length, `${down.seen.length} of ${list.parts.length} ${down.bad.slice(0, 3).join(' ')}`);
    ok(`${t}: Previous goes all the way back`, up.seen.join() === [...list.parts.slice(0, -1).reverse(), '#contents'].join() && !up.bad.length, `${up.seen.length} ${up.bad.slice(0, 3).join(' ')}`);
    // a group's link, a link in the list, then Back
    if (w >= 1024) {
      const g = []; for (const href of list.groups) { await r.evaluate((x) => document.querySelector(`.lib-groups a[href="${x}"]`).click(), href); await frame(r); const x = await r.evaluate(at); if (`#${x.group}` !== href || Math.abs(x.gap - 24) > 2) g.push(JSON.stringify(x)); }
      ok(`${t}: a group's link goes to its heading and marks the group`, list.groups.length > 9 && !g.length, g.slice(0, 3).join(' '));
    }
    await sleep(600); await r.evaluate(() => { location.hash = ''; scrollTo(0, 0); }); await sleep(300);
    await r.evaluate(() => document.querySelector('[data-step="1"]').click()); await sleep(200);
    await r.click('.lib-step button'); await sleep(200);
    const open = await r.evaluate(() => { const a = document.querySelector('.lib-all'), b = a.getBoundingClientRect(), bar = document.querySelector('.lib-bar').getBoundingClientRect(); return { open: a.matches(':popover-open'), under: Math.abs(b.top - bar.bottom) <= 1, fits: b.bottom <= innerHeight + 1 && b.left >= 0 && b.right <= innerWidth + 1, over: a.scrollWidth - a.clientWidth, small: [...a.querySelectorAll('a')].filter((x) => x.getBoundingClientRect().height < 24).length }; });
    ok(`${t}: the part's name opens the list, under the bar and inside the screen`, open.open && open.under && open.fits && open.over <= 0 && !open.small, JSON.stringify(open));
    await r.screenshot({ path: `${OUT}/library-nav-${w}.png` });
    await r.keyboard.press('Escape'); await sleep(100);
    const shut = await r.evaluate(() => ({ open: document.querySelector('.lib-all').matches(':popover-open'), focus: document.activeElement.matches('.lib-step button') }));
    ok(`${t}: Escape closes it and gives the keyboard back`, !shut.open && shut.focus, JSON.stringify(shut));
    await r.click('.lib-step button'); await sleep(150);
    await r.evaluate(() => document.querySelector('.lib-all a[href="#mock"]').click()); await sleep(1500);
    const far = await r.evaluate(at), closed = await r.evaluate(() => !document.querySelector('.lib-all').matches(':popover-open'));
    ok(`${t}: a link in the list closes it and lands, and stays there while the frames above load`, closed && far.cur === 'mock' && Math.abs(far.gap - 24) <= 2, JSON.stringify(far));
    await r.evaluate(() => { const d = document.createElement('div'); d.id = 'grow'; d.style.height = '600px'; d.style.overflowAnchor = 'none'; document.documentElement.style.overflowAnchor = 'none'; document.querySelector('#colors').append(d); }); await sleep(200);
    const grown = await r.evaluate(at); ok(`${t}: also in a browser that doesn't hold its place`, grown.cur === 'mock' && Math.abs(grown.gap - 24) <= 2, JSON.stringify(grown));
    await r.evaluate(() => scrollBy(0, 300)); await sleep(150); const y0 = await r.evaluate(() => scrollY);
    await r.evaluate(() => { document.querySelector('#grow').style.height = '601px'; }); await sleep(150);
    ok(`${t}: but not once you scroll away`, Math.abs(await r.evaluate(() => scrollY) - y0) <= 2);
    await r.goBack(); await sleep(500); const back = await r.evaluate(at);
    ok(`${t}: Back goes to the part before`, back.id === 'colors' && back.cur === 'colors', JSON.stringify(back));
    // scrolling alone, and nothing on top of the bar on the way
    const by = await r.evaluate(async () => {
      const wait = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))), bad = [], cover = []; document.documentElement.style.overflowAnchor = '';
      for (const id of ['type', 'grid-table', 'pen-arrow', 'used', 'menu']) { scrollTo(0, scrollY + document.getElementById(id).getBoundingClientRect().top - 60); await wait(); await wait(); const on = document.querySelector('.lib-all [aria-current]')?.hash; if (on !== `#${id}`) bad.push(`${id} ${on}`); }
      for (let y = 1500; y < document.documentElement.scrollHeight - innerHeight; y += innerHeight * .37) { scrollTo(0, y); await wait(); const b = document.querySelector('.lib-bar').getBoundingClientRect(); if (b.top > 0 || b.top < -1) continue; for (const x of [.1, .3, .5, .7, .9]) if (!document.elementFromPoint(innerWidth * x, b.top + 28)?.closest('.lib-bar')) cover.push(Math.round(y)); }
      return { bad, cover };
    });
    ok(`${t}: scrolling names the part you're in`, !by.bad.length, by.bad.join(', '));
    ok(`${t}: no sample shows over the bar`, !by.cover.length, by.cover.slice(0, 5).join(', '));
    await ctx.close();
  }));
  // the keyboard stays on a step; an address with a part in it opens there; the footer's link works without a reload, and so does Back
  const r = await mk();
  await r.goto(`${B}/library/#lanes`, { waitUntil: 'load' }); await sleep(2500);
  const deep = await r.evaluate(at); ok('library nav: an address with a part in it opens at that part', deep.cur === 'lanes' && Math.abs(deep.gap - 24) <= 2, JSON.stringify(deep));
  const y0 = await r.evaluate(() => scrollY); await r.focus('.lib-groups a'); await r.focus('[data-step="1"]'); await sleep(150);
  ok('library nav: focus in the bar leaves the page where it is', await r.evaluate(() => scrollY) === y0);
  await r.keyboard.press('Enter'); await sleep(150); await r.keyboard.press('Enter'); await sleep(150);
  const keys = await r.evaluate(() => ({ cur: document.querySelector('.lib-now').textContent, on: document.activeElement.matches('[data-step="1"]'), says: document.activeElement.textContent.trim() }));
  ok('library nav: Enter twice on Next goes two parts on, and Next says where it goes', keys.cur === 'Double diamond' && keys.on && keys.says === 'Next: Screen heights', JSON.stringify(keys));
  await r.goto(`${B}/about/`, { waitUntil: 'load' }); await r.evaluate(() => { window.same = 1; });
  await r.evaluate(() => document.querySelector('.site-foot a[href="/library/"]').click()); await r.waitForFunction(() => location.pathname === '/library/' && document.querySelector('.lib-bar')); await sleep(800);
  await r.evaluate(() => document.querySelector('[data-step="1"]').click()); await sleep(200);
  const soft = await r.evaluate(() => ({ same: window.same, now: document.querySelector('.lib-now').textContent }));
  ok('library nav: works when you come by the footer link', soft.same === 1 && soft.now === 'Colors', JSON.stringify(soft));
  await r.goBack(); await sleep(200); await r.goBack(); await sleep(1000);
  ok('library nav: and Back leaves again', new URL(r.url()).pathname === '/about/', r.url());
  await r.close();
}
