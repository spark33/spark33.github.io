import { B, sleep, ok, mk } from '../helpers.mjs';

// The redesign piece: the board of references (2026-12-25) and the drawings that change once (2026-12-27)
export default async () => {
  const N = { github: 'GitHub', spaces: 'Hugging Face Spaces', 'app-store': 'App Store Connect', polaris: 'Shopify Polaris' };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/redesign-skill/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const cells = []; for (const e of document.querySelectorAll('.refs li')) { const i = e.querySelector('img'); i.loading = 'eager'; await i.decode(); cells.push({ name: e.querySelector('b').textContent, src: i.currentSrc.match(/([^/]+)\.webp/)[1], alt: i.alt, nat: i.naturalWidth / i.naturalHeight, natW: i.naturalWidth, ...box(i), textT: ink(e.querySelector('p')).t, textR: ink(e.querySelector('p')).r }); }
      const small = [...document.querySelectorAll('.refs p, .mo-s :is(b, span, p, em)')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14 && e.getClientRects().length).length;
      return { cells, small, links: [...document.querySelectorAll('.refs figcaption a')].map((a) => a.host), lead: [...document.querySelectorAll('.pbody > .lead img')].map((i) => i.getAttribute('src').match(/([a-z-]+?)(-en)?\.webp/)[1]).join(), slots: document.querySelectorAll('.slot').length, over: document.documentElement.scrollWidth - innerWidth }; });
    const tag = `board ${w} ${L || '/en'}`, c = m.cells, two = w >= 768, near = (x, y, d = 1) => Math.abs(x - y) <= d;
    ok(`${tag}: four references in order, each picture loaded, unstretched, one size, sharp at 2x, with alt text and its line under it`, c.map((x) => x.src).join() === Object.keys(N).join() && c.every((x) => N[x.src] === x.name) && ['Public', 'Spaces', 'Apple', 'Shopify'].every((k, i) => c[i].alt.includes(k)) && c.every((x) => near(x.nat, x.w / x.h, .02) && near(x.w, c[0].w) && x.natW >= x.w * 1.9 && x.alt.length > 20 && x.textT > x.b && x.textR <= x.r + 1), JSON.stringify(c));
    ok(`${tag}: ${two ? 'two by two' : 'one under another'}, and it never opens the piece`, (two ? near(c[0].t, c[1].t) && near(c[2].t, c[3].t) && c[2].t > c[0].b && c[1].l > c[0].r : c.every((x, i) => !i || x.t > c[i - 1].b)) && m.links.join() === 'developer.apple.com,shopify.dev', JSON.stringify(m.links));
    ok(`${tag}: nothing under 14px or past the page; no box left to fill, and the calendar before and after opens the piece`, !m.small && m.over <= 0 && m.slots === 0 && m.lead === 'calendar-before,calendar-after', JSON.stringify([m.small, m.slots, m.lead, m.over]));
    // the drawings: with motion off they show the after; the buttons go back and forth, nothing under them moves, and no part leaves the drawing
    const mo = []; for (const i of [0, 1, 2, 3, 4, 5]) { await p.evaluate((i) => document.querySelectorAll('.prose figure.mo')[i].scrollIntoView({ block: 'center', behavior: 'instant' }), i); await sleep(60);
      mo.push(await p.evaluate(async (i) => { const f = document.querySelectorAll('.prose figure.mo')[i], s = f.querySelector('.mo-s'), b = [...f.querySelectorAll('.mo-c button')], R = (e) => e.getBoundingClientRect(), wait = () => new Promise((r) => setTimeout(r, 900));
        const look = () => ({ on: b.map((x) => x.getAttribute('aria-pressed')).join(), h: Math.round(R(f).height), out: [...s.querySelectorAll('*')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && (R(e).left < R(f).left - 2 || R(e).right > Math.min(innerWidth, R(f).right) + 2)).length, text: s.innerText.replace(/\s+/g, ' ').length });
        b[1].click(); await wait(); const after = look(); b[0].click(); await wait(); const before = look(); b[1].click(); await wait();
        return { n: b.length, tap: Math.min(...b.map((x) => R(x).height)), after, before, group: f.querySelector('.mo-c').getAttribute('aria-label'), last: look() }; }, i)); }
    ok(`${tag}: six drawings change with their buttons and hold their height, and nothing runs out of them`, mo.every((x) => x.n === 2 && x.tap >= 44 && x.group && x.after.on === 'false,true' && x.before.on === 'true,false' && x.after.h === x.before.h && x.last.h === x.after.h && !x.after.out && !x.before.out && x.after.text > 0 && x.before.text > 0), JSON.stringify(mo));
    await p.close();
  }
  // by itself: the before stays long enough to read, then it changes once; pointing at it first leaves it alone
  for (const touch of [false, true]) { const p = await mk({ w: 1440, h: 900 }); await p.goto(B + '/writing/redesign-skill/', { waitUntil: 'networkidle0' });
    const at = () => p.evaluate(() => document.querySelector('.mo-nav').classList.contains('is-a')); const was = await at();
    await p.evaluate(() => document.querySelector('.mo-nav').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(1500); const read = await at();
    if (touch) { const r = await p.evaluate(() => { const r = document.querySelector('.mo-nav .mo-s').getBoundingClientRect(); return [r.left + 40, r.top + 40]; }); await p.mouse.move(...r); }
    await sleep(2200); const end = await at(); ok(`board: a drawing waits, then changes once by itself${touch ? '; pointing at it stops that' : ''}`, was && read && end === touch, JSON.stringify([was, read, end])); await p.close(); }
  { const p = await mk({ w: 1440, h: 900, reduced: true }); await p.goto(B + '/writing/redesign-skill/', { waitUntil: 'networkidle0' });
    ok('board: with reduced motion every drawing starts on the after', await p.evaluate(() => [...document.querySelectorAll('.prose figure.mo')].every((f) => !f.classList.contains('is-a')))); await p.close(); }
};
