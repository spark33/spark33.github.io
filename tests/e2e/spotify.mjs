import { B, ok, mk } from '../helpers.mjs';

// The data-model essay: Wrapped's own numbers open the piece, and four relationship rows are shown as Spotify's own screens (2026-12-26)
export default async () => {
  const N = { '': { 'liked-songs': 'Liked Songs', 'collaborative-playlist': 'Collaborative playlist', jam: 'Jam', blend: 'Blend' }, '/ko': { 'liked-songs': '좋아요 표시한 곡', 'collaborative-playlist': '공유 플레이리스트', jam: 'Jam', blend: 'Blend' } };
  const ROW = { '': ['User likes Track', 'User edits Playlist', 'User is in Session', 'User + User, via Plays'], '/ko': ['사용자가 곡을 좋아함', '사용자가 플레이리스트를 편집함', '사용자가 세션에 참여함', '두 사용자의 재생 기록을 합침'] };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/work/data-model/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY, w: r.width, h: r.height }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const cells = []; for (const e of document.querySelectorAll('.refs li')) { const i = e.querySelector('img'); i.loading = 'eager'; await i.decode(); cells.push({ name: e.querySelector('b').textContent, line: e.querySelector('p').textContent, src: i.currentSrc.match(/([^/]+)\.webp/)[1], alt: i.alt.length, nat: i.naturalWidth / i.naturalHeight, natW: i.naturalWidth, ...box(i), textT: ink(e.querySelector('p')).t, textR: ink(e.querySelector('p')).r }); }
      const li = document.querySelector('.pbody > .lead img'); await li.decode();
      const rows = [...document.querySelectorAll('.crrud tbody th[scope=row]')].map((e) => e.textContent), table = document.querySelector('.crrud').textContent, notes = [...document.querySelectorAll('a[href*="2026-wrapped-user-experience"]')].length;
      return { cells, rows, table, notes, lead: { file: li.currentSrc.split('/').at(-1), shape: Math.abs(li.getBoundingClientRect().width / li.getBoundingClientRect().height - li.naturalWidth / li.naturalHeight) < .02, natW: li.naturalWidth, w: li.getBoundingClientRect().width, alt: li.alt, words: [...document.querySelector('.lead figcaption').childNodes].filter((n) => n.tagName !== 'A').map((n) => n.textContent).join('').trim() }, links: [...document.querySelectorAll('.refs figcaption a, .lead figcaption a')].map((e) => new URL(e.href).host), slots: document.querySelectorAll('.slot').length, over: document.documentElement.scrollWidth - innerWidth }; });
    const tag = `spotify ${w} ${L || '/en'}`, c = m.cells, two = w >= 768, near = (x, y, d = 1) => Math.abs(x - y) <= d;
    ok(`${tag}: Wrapped's numbers open the piece, whole on every screen`, m.lead.file === 'wrapped.webp' && m.lead.shape && m.lead.natW >= m.lead.w && /74/.test(m.lead.alt) && /(own|매긴다)\.$/.test(m.lead.words), JSON.stringify(m.lead)); // the viewer drops a caption's links: what's left still ends as a sentence
    ok(`${tag}: four screens in the grid's order, each named, each under the row it stands for, unstretched, one size, sharp at 2x`, c.map((x) => x.src).join() === Object.keys(N[L]).join() && c.every((x, i) => x.name === N[L][x.src] && x.line.includes(ROW[L][i]) && m.rows.includes(ROW[L][i]) && near(x.nat, x.w / x.h, .02) && near(x.w, c[0].w) && x.natW >= x.w * 1.9 && x.alt > 40 && x.textT > x.b && x.textR <= x.r + 1), JSON.stringify([c, m.rows]));
    ok(`${tag}: ${two ? 'two by two' : 'one under another'}, all five sources linked, no box left to fill, nothing past the page`, (two ? near(c[0].t, c[1].t) && near(c[2].t, c[3].t) && c[2].t > c[0].b && c[1].l > c[0].r : c.every((x, i) => !i || x.t > c[i - 1].b)) && m.links.length === 5 && m.links.every((x) => x === 'newsroom.spotify.com') && m.notes === 1 && m.slots === 0 && m.over <= 0, JSON.stringify([m.links, m.notes, m.slots, m.over]));
    ok(`${tag}: the grid uses the names the app has now`, (L ? ['플러스 버튼', '청취 활동'] : ['The plus button', 'Listening Activity']).every((x) => m.table.includes(x)) && !/The heart|Friend Activity|하트|친구 활동/.test(m.table));
    await p.close();
  }
};
