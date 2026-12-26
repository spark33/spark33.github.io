import { B, ok, mk } from '../helpers.mjs';

// The model drawing (2026-12-25): nouns in boxes, verbs on the lines, in one of two layouts that can be read at every width
export default async () => {
  const READS = {
    '': ['User likes Track', 'User presses Play', 'Play is of Track', 'User follows Artist', 'Artist makes Album', 'Track is in Album', 'User edits Playlist', 'Track is in Playlist', 'Device has Track', 'Plan covers User', 'User is in Session', 'User follows User', 'Track is like Track (dashed)'],
    '/ko': ['사용자 좋아한다 곡', '사용자 누른다 재생', '재생 기록한다 곡', '사용자 팔로우한다 아티스트', '아티스트 낸다 앨범', '곡 들어 있다 앨범', '사용자 편집한다 플레이리스트', '곡 들어 있다 플레이리스트', '기기 담고 있다 곡', '요금제 묶는다 사용자', '사용자 참여한다 세션', '사용자 팔로우한다 사용자', '곡 비슷하다 곡 (dashed)'],
  };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [600, 900, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/writing/data-model/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => {
      await document.fonts.ready; const f = document.querySelector('figure.model'), shown = [...f.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 0), s = shown[0], F = f.getBoundingClientRect(), S = s.getBoundingClientRect(), k = S.width / s.viewBox.baseVal.width;
      const R = (e) => { const b = e.getBoundingClientRect(); return { n: e.textContent, l: b.left, r: b.right, t: b.top + b.height * .2, b: b.bottom - b.height * .2 }; }, hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      const boxes = [...s.querySelectorAll('.nouns rect')].map(R), nouns = [...s.querySelectorAll('.nouns text')].map(R), verbs = [...s.querySelectorAll('.verbs text')].map(R), gaps = [...s.querySelectorAll('.verbs rect')].map(R), ring = R(s.querySelector('.ring')), bad = [];
      nouns.forEach((n, i) => { if (n.l < boxes[i].l + 3 || n.r > boxes[i].r - 3) bad.push(n.n + ' fills its box'); });
      verbs.forEach((v, i) => { boxes.forEach((b, j) => { if (hit(v, b)) bad.push(`${v.n} on ${nouns[j].n}`); }); verbs.slice(i + 1).forEach((o) => { if (hit(v, o)) bad.push(`${v.n} on ${o.n}`); }); if (hit(v, ring)) bad.push(`${v.n} on the ring`); if (v.l < F.left - 1 || v.r > F.right + 1) bad.push(`${v.n} past the figure`); });
      verbs.forEach((v, i) => { const g = gaps[i]; if (v.l < g.l + 1 || v.r > g.r - 1) bad.push(`${v.n} wider than its gap`); verbs.forEach((o, j) => { if (j !== i && hit(g, o)) bad.push(`the gap of ${v.n} over ${o.n}`); }); });
      // no line runs through a box or crosses another line's verb
      const at = (e, q) => { const c = e.getPointAtLength(q); return [S.left + (c.x - s.viewBox.baseVal.x) * k, S.top + (c.y - s.viewBox.baseVal.y) * k]; }, runs = [...s.querySelectorAll('.lines path')].filter((_, i) => i % 2 === 0);
      runs.forEach((e, i) => { const n = e.getTotalLength(); for (let q = 0; q <= n; q += 4) { const [x, y] = at(e, q), on = (b) => x > b.l && x < b.r && y > b.t && y < b.b; boxes.forEach((b, j) => { if (on(b)) bad.push(`line ${verbs[i].n} through ${nouns[j].n}`); }); gaps.forEach((g, j) => { if (j !== i && on(g)) bad.push(`line ${verbs[i].n} through the gap of ${verbs[j].n}`); }); } });
      // who does what to whom, read off the drawing: the box each line starts at, its verb, the box its arrow lands on
      const near = ([x, y]) => { const d = boxes.map((b) => Math.hypot(Math.max(b.l - x, 0, x - b.r), Math.max(b.t - y, 0, y - b.b))); return nouns[d.indexOf(Math.min(...d))].n; };
      const reads = runs.map((e, i) => { const tip = e.nextElementSibling, a = at(tip, tip.getTotalLength() / 2); return `${near(at(e, 0))} ${verbs[i].n} ${near(a)}` + (e.matches('.inferred') ? ' (dashed)' : ''); });
      const c = [(ring.l + ring.r) / 2, (ring.t + ring.b) / 2], said = s.getAttribute('aria-label');
      const px = (q) => parseFloat(getComputedStyle(s.querySelector(q)).fontSize) * k, grid = [...document.querySelectorAll('.crrud tbody tr')], from = grid.findLastIndex((r) => r.matches('.grp'));
      return { shown: shown.length, which: s.getAttribute('class'), noun: +px('.nouns text').toFixed(1), verb: +px('.verbs text').toFixed(1), nouns: nouns.length, lines: runs.length, verbs: verbs.length, dashed: s.querySelectorAll('.inferred').length, rows: grid.slice(from + 1).map((r) => r.querySelector('th').textContent), reads, circled: near(c), said, edge: +Math.abs(Math.min(...boxes.map((b) => b.l)) - F.left).toFixed(1), left: Math.round(F.left), img: s.getAttribute('role') === 'img', over: document.documentElement.scrollWidth - innerWidth, tall: Math.round(S.height), bad: [...new Set(bad)] };
    });
    ok(`model ${w} ${L || '/en'}: one drawing, every noun and verb readable and clear of the rest`, m.shown === 1 && m.which === (w >= 1024 ? 'm-wide' : 'm-tall') && m.noun >= 12.8 && m.edge <= 2 && m.verb >= 15 && m.nouns === 9 && m.img && m.over <= 0 && !m.bad.length, JSON.stringify({ ...m, reads: 0, rows: 0, said: 0 }));
    ok(`model ${w} ${L || '/en'}: it says what the piece says, every direct relationship in the grid with it, and so does its text`, m.reads.join() === READS[L].join() && m.circled === (L ? '재생' : 'Play') && (L ? m.rows.length === 8 && READS[L].every((x) => m.said.includes(x.split(' ')[1])) : m.rows.filter((x) => !/via/.test(x)).every((x) => m.reads.includes(x)) && m.rows.length === 8 && READS[L].every((x) => m.said.includes(x.replace(' (dashed)', '')))), JSON.stringify([m.reads, m.circled]));
    await p.close();
  }
};
