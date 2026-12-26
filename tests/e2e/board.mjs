import { B, ok, mk } from '../helpers.mjs';

// The redesign essay: the board of references and the day to scale (2026-12-25)
export default async () => {
  const N = { github: 'GitHub', spaces: 'Hugging Face Spaces', 'app-store': 'App Store Connect', polaris: 'Shopify Polaris' };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/redesign-skill/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const cells = []; for (const e of document.querySelectorAll('.refs li')) { const i = e.querySelector('img'); i.loading = 'eager'; await i.decode(); cells.push({ name: e.querySelector('b').textContent, src: i.currentSrc.match(/([^/]+)\.webp/)[1], alt: i.alt, nat: i.naturalWidth / i.naturalHeight, natW: i.naturalWidth, ...box(i), textT: ink(e.querySelector('p')).t, textR: ink(e.querySelector('p')).r }); }
      const ol = document.querySelector('.day ol'), T = getComputedStyle(ol, '::before'), O = box(ol), wide = parseFloat(T.width) > 100;
      const rows = [...ol.children].map((e) => { const c = getComputedStyle(e, '::before'), r = box(e), a = wide ? (c.right === '0px' && c.left !== '0px' ? r.r - parseFloat(c.width) : r.l) - O.l : r.t - O.t, n = parseFloat(wide ? c.width : c.height), full = wide ? O.w : O.h;
        return { say: e.querySelector('b').textContent, from: a / full, to: (a + n) / full, bg: c.backgroundColor, ink: ink(e), bar: parseFloat(T.height) }; });
      const small = [...document.querySelectorAll('.refs p, .day li')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14).length;
      return { cells, wide, O, rows, small, links: [...document.querySelectorAll('.refs figcaption a')].map((a) => a.host), lead: !!document.querySelector('.pbody > .lead'), slots: document.querySelectorAll('.slot').length, over: document.documentElement.scrollWidth - innerWidth }; });
    const tag = `board ${w} ${L || '/en'}`, c = m.cells, two = w >= 768, near = (x, y, d = 1) => Math.abs(x - y) <= d;
    ok(`${tag}: four references in order, each picture loaded, unstretched, one size, sharp at 2x, with alt text and its line under it`, c.map((x) => x.src).join() === Object.keys(N).join() && c.every((x) => N[x.src] === x.name) && ['Public', 'Spaces', 'Apple', 'Shopify'].every((k, i) => c[i].alt.includes(k)) && c.every((x) => near(x.nat, x.w / x.h, .02) && near(x.w, c[0].w) && x.natW >= x.w * 1.9 && x.alt.length > 20 && x.textT > x.b && x.textR <= x.r + 1), JSON.stringify(c));
    ok(`${tag}: ${two ? 'two by two' : 'one under another'}, and it never opens the piece`, (two ? near(c[0].t, c[1].t) && near(c[2].t, c[3].t) && c[2].t > c[0].b && c[1].l > c[0].r : c.every((x, i) => !i || x.t > c[i - 1].b)) && !m.lead && m.links.join() === 'developer.apple.com,shopify.dev', JSON.stringify(m.links));
    // the bars are where their own labels say, on a line from 10:52 to 18:25
    const at = (s) => (([a, b]) => (a * 60 + +b - 652) / 453)(s.split(':')), want = m.rows.map((r) => { const t = r.say.match(/\d+:\d\d/g).map(at); return t.length === 2 ? t : [t[0], t[0] + 20 / 453]; });
    const px = m.wide ? m.O.w : m.O.h;
    ok(`${tag}: three stretches where their times say, to scale, in ink`, m.wide === (w >= 1024 || m.O.w >= 680) && m.rows.length === 3 && m.rows.every((r, i) => near(r.from * px, want[i][0] * px, 3) && near(r.to * px, want[i][1] * px, 3) && r.bg === 'rgb(17, 17, 17)'), JSON.stringify([m.wide, m.rows, want]));
    ok(`${tag}: no label touches another, a bar or the edge; nothing under 14px or past the page; six boxes left to fill`, m.rows.every((r, i) => r.ink.l >= m.O.l - 1 && r.ink.r <= m.O.r + 1 && r.ink.b <= m.O.b + 1 && (!i || (m.wide ? r.ink.l > m.rows[i - 1].ink.r + 12 : r.ink.t > m.rows[i - 1].ink.b)) && (!m.wide || r.ink.t >= m.O.t + r.bar)) && !m.small && m.over <= 0 && m.slots === 6, JSON.stringify([m.rows, m.O, m.small, m.slots, m.over]));
    if (w === 1440) { const cdp = await p.createCDPSession(); await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-color-scheme', value: 'dark' }] });
      const f = await p.evaluate(() => { const g = (e) => getComputedStyle(e, '::before'), ol = document.querySelector('.day ol'); return { on: matchMedia('(forced-colors: active)').matches, bars: [...ol.children].map((e) => g(e).backgroundColor), line: g(ol).borderTopWidth, page: getComputedStyle(document.body).backgroundColor }; });
      ok(`${tag}: high contrast keeps the bars and outlines the day`, f.on && f.line === '1px' && f.bars.every((x) => x !== f.page), JSON.stringify(f)); }
    await p.close();
  }
};
