import { B, ok, setPhase, mk } from '../helpers.mjs';

// sola's day opens its piece, to scale (2026-12-26): each mark is at its message's minute, each line ends on its own column, and all of it is there without a script
const day = async () => {
  setPhase('sday');
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/work/sola/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const f = document.querySelector('.sday'), ol = f.querySelector('ol'), O = ol.getBoundingClientRect(), H = document.querySelector('.page-head').getBoundingClientRect(), px = parseFloat;
      const text = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      const items = [...ol.children].map((li) => { const t = li.querySelector('time').textContent.trim(), [hh, mm] = t.split(':').map(Number), b = getComputedStyle(li, '::before'), a = getComputedStyle(li, '::after'), r = li.getBoundingClientRect(), x = text(li);
        return { t, off: +(px(b.left) - (hh * 60 + mm) / 1440 * O.width).toFixed(1), mark: b.top === '0px' && px(b.width) === 4 && b.height === getComputedStyle(ol, '::before').height && b.backgroundColor === 'rgb(17, 17, 17)', kind: li.querySelector('.when span').textContent, line: a.content !== 'none', from: +(px(a.left) - (r.left - O.left)).toFixed(1), to: +(px(a.left) + px(a.width) - px(b.left) - px(b.width)).toFixed(1), foot: px(a.top) + px(a.height), top: r.top - O.top + px(getComputedStyle(li).paddingTop), text: x.top - O.top, over: x.right > r.right + 1, see: getComputedStyle(li).opacity === '1' }; });
      const hrs = [...f.querySelectorAll('.hours span')].map((e) => { const r = text(e); return { s: e.textContent, l: r.left - O.left, r: r.right - O.left }; });
      return { items, hrs, W: O.width, full: Math.abs(O.left - H.left - px(getComputedStyle(document.querySelector('.page-head')).paddingLeft)), btn: f.querySelectorAll('button, script').length, bar: Math.abs(px(getComputedStyle(ol, '::before').width) - O.width) <= 1 && !/, 0\)|255, 255, 255/.test(getComputedStyle(ol, '::before').backgroundColor), band: px(getComputedStyle(ol, '::before').height), small: [...f.querySelectorAll('*')].some((e) => px(getComputedStyle(e).fontSize) < 14), over: document.documentElement.scrollWidth - innerWidth }; });
    const wide = m.W >= 640, tag = `sday ${w} ${L || '/en'}`;
    ok(`${tag}: three marks, each at its message's minute, all shown at once and nothing to press`, m.items.map((x) => x.t).join() === '07:46,09:17,20:43' && m.items.every((x) => Math.abs(x.off) <= 1 && x.mark && x.see) && !m.btn && m.bar && m.items.map((x) => x.kind).join() === (L ? '메일 정리,아침 잔소리,저녁 전화 알림' : 'Inbox receipt,Morning reminder,Evening nudge'), JSON.stringify(m.items));
    ok(`${tag}: ${wide ? 'each line starts on its column, ends at its mark and stops above the words' : 'a list under the day, with no lines'}`, m.items.every((x) => x.line === wide && x.text > (wide ? x.foot : m.band) && (!wide || (Math.abs(x.from) <= 1 && Math.abs(x.to) <= 1))), JSON.stringify(m.items));
    ok(`${tag}: as wide as a lead picture, hours in a row that don't touch, nothing past its column or the page`, m.full <= 1 && m.hrs.map((x) => x.s).join() === '00:00,06:00,12:00,18:00,24:00' && m.hrs.every((x, i) => (i % 4 ? Math.abs((x.l + x.r) / 2 - i / 4 * m.W) <= 1 : Math.abs(i ? x.r - m.W : x.l) <= 2) && x.l >= -1 && x.r <= m.W + 1 && (!i || x.l > m.hrs[i - 1].r + 4)) && !m.items.some((x) => x.over) && !m.small && m.over <= 0, JSON.stringify([m.full, m.hrs, m.over]));
    await p.close();
  }
};

// sola's records, drawn (2026-12-25): the timetable keeps each name in its column and closes four messages into one, the mail tools' new
// fields are only in After, and the replays add up to what the text and the glance card say
const records = async () => {
  setPhase('records');
  const R = { '': { mail: 'Sorts the mail', four: 'Money tasks,Tonight,Key dates,Overdue', ba: 'Before,After', v: ['Pass', 'Partial'], glance: '9 past mistakes replayed on November 16: 7 passed, 2 partial' },
    '/ko': { mail: '메일 정리', four: '돈 관련 할 일,오늘 저녁,기념일,밀린 일', ba: '고치기 전,고친 뒤', v: ['통과', '부분 통과'], glance: '지난 실수 9개를 11월 16일에 재현: 통과 7, 부분 통과 2' } };
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1920, 1000, false], [1440, 900, false], [1200, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/work/sola/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const say = (e) => e.textContent.trim(), box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return box(r); };
      const bad = [], inside = (e, o) => { const a = ink(e), b = box(o); if (a.l < b.l || a.r > b.r + .5 || a.t < b.t - 1 || a.b > b.b + 1) bad.push(`${say(e)} leaves its box`); };
      const rows = [...document.querySelectorAll('.mornings > ol > li')].map((r) => [...r.querySelectorAll('ul > li')].map((e) => { const s = e.querySelector('span'), n = [...s.querySelectorAll('i')], c = getComputedStyle(s); (n.length ? n : [s]).forEach((x) => inside(x, s));
        return { cls: e.className, at: say(e.querySelector('time')), names: (n.length ? n : [s]).map(say), xs: (n.length ? n : [s]).map((x) => ink(x).l), bg: c.backgroundColor, ...box(s), tx: ink(e.querySelector('time')).l }; }));
      const pen = document.querySelector('.mornings em'), P = ink(pen); document.querySelectorAll('.mornings :is(ul span, time)').forEach((e) => { const b = box(e); if (P.l < b.r && P.r > b.l && P.t < b.b - 2 && P.b > b.t + 2) bad.push('the note sits on ' + say(e)); }); // the note has room of its own
      const hits = [...document.querySelectorAll('.hits .mail')].map((d) => [...d.querySelectorAll(':scope > div')].map((x) => { x.querySelectorAll('dd').forEach((y) => { if (!y.querySelector('.bar') || y.closest('.new')) inside(y, x.querySelector('dl')); }), x.querySelectorAll('.bar').forEach((y) => { const u = box(y), v = box(y.closest('dl')); if (u.r > v.r || u.b - u.t < 6 || u.r - u.l < 40) bad.push('a bar is missing or outside'); }); return { head: say(x.querySelector('b')), keys: [...x.querySelectorAll('dt')].map(say).join(), news: [...x.querySelectorAll('.new dd')].map((y) => { const c = y.cloneNode(true); c.querySelectorAll('.bar').forEach((n) => n.replaceWith('…')); return c.textContent; }).join('|'), split: [...x.querySelectorAll('.new dd:has(.bar)')].filter((y) => { const n = y.querySelector('.nowrap'); return !n || n.getClientRects().length !== 1 || !/^\(/.test(n.textContent) || n.getBoundingClientRect().right > x.querySelector('dl').getBoundingClientRect().right; }).length, top: box(x).t }; }));
      const reps = [...document.querySelectorAll('.replays li')].map((e) => { const d = getComputedStyle(e, '::after'), s = e.querySelector('span'), b = e.querySelector('b'); if (!b.matches('.sr-only') && ink(s).r > ink(b).l && ink(s).t < ink(b).b - 2) bad.push(`${say(s)} runs into its grade`); return { day: e.querySelector('time').dateTime, half: /gradient/.test(d.backgroundImage), v: say(b), why: !!s.querySelector('small') && !b.matches('.sr-only') }; });
      const small = [...document.querySelectorAll('.mornings, .hits, .replays')].flatMap((f) => [...f.querySelectorAll('*')]).filter((e) => !e.closest('.sr-only') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map(say);
      return { bad, rows, hits, reps, small, page: document.querySelector('main').textContent, slots: [...document.querySelectorAll('.slot')].length, over: document.documentElement.scrollWidth - innerWidth }; });
    const r = R[L], wide = w >= 1024, [a, b, c] = m.rows, near = (x, y) => Math.abs(x - y) <= 1;
    ok(`records ${w} ${L || '/en'}: five messages, then one with the mail gone, then one and the mail`, a.map((x) => x.at).join() === '8:47,9:11,9:17,9:23,9:41' && a.map((x) => x.names[0]).join() === [r.mail, r.four].join() && b.map((x) => x.at).join() === '8:47,9:17' && b[0].cls === 'gone' && b[0].bg === 'rgba(0, 0, 0, 0)' && c.map((x) => x.at).join() === '7:43,9:17' && [b[1], c[1]].every((x) => x.names.join() === r.four) && [a[0], c[0]].every((x) => x.bg === 'rgb(17, 17, 17)') && [...a.slice(1), b[1], c[1]].every((x) => x.bg === 'rgb(243, 243, 243)'), JSON.stringify(m.rows));
    if (wide) ok(`records ${w} ${L || '/en'}: every name and time keeps its column, and the one message is as wide as the four it replaced`, [b[1], c[1]].every((x) => x.xs.every((v, i) => near(v, a[i + 1].xs[0])) && near(x.l, a[1].l) && near(x.r, a[4].r) && near(x.tx, a[2].tx)) && near(b[0].l, a[0].l) && c[0].r < a[0].l, JSON.stringify(m.rows));
    ok(`records ${w} ${L || '/en'}: the tools say more after the fix, word for word but for a date taken out, beside before when there's room`, m.hits.length === 2 && m.hits.every(([x, y]) => [x.head, y.head].join() === r.ba && x.keys === 'from,subject,date' && y.keys === 'from,subject,date,state,note' && !x.news && (wide ? near(x.top, y.top) : y.top > x.top + 50)) && m.hits.map(([, y]) => y.news).join() === 'draft|unsent draft: never went out,received|a later message was sent (…); this bounce is already handled' && m.hits.every(([, y]) => y.split === 0), JSON.stringify(m.hits));
    ok(`records ${w} ${L || '/en'}: nine replays in order, seven full dots and two halves, each half with its reason, as the glance card says`, m.reps.length === 9 && m.reps.every((x, i) => (x.v === r.v[1]) === x.half && x.half === x.why && r.v.includes(x.v) && (!i || m.reps[i - 1].day <= x.day)) && m.reps.filter((x) => x.half).length === 2 && m.page.includes(r.glance), JSON.stringify(m.reps));
    ok(`records ${w} ${L || '/en'}: nothing leaves its box, under 14px or past the page; no box left to fill`, !m.bad.length && !m.small.length && m.over <= 0 && m.slots === 0, JSON.stringify([m.bad, m.small, m.slots, m.over]));
    await p.close();
  }
};

// the case study's measurements: each bar as long as its words say, the same outline for all, words clear of it
const shrunk = async () => {
  for (const L of ['', '/ko']) for (const [w, h, mobile] of [[1440, 900], [1200, 800], [1024, 768], [820, 1180], [390, 844, true], [320, 640, true]]) {
    const p = await mk({ w, h, mobile }); await p.goto(B + L + '/work/baze/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(async () => { await document.fonts.ready;
      const box = (e) => e.getBoundingClientRect(), ink = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      return { over: document.documentElement.scrollWidth - innerWidth, rows: [...document.querySelectorAll('.shrunk li')].map((li) => { const [of, bar, how] = ['.of', '.bar', '.how'].map((s) => li.querySelector(s)), i = bar.querySelector('i'), b = box(bar), hit = (e) => { const r = ink(e); return r.left < b.right && r.right > b.left && r.top < b.bottom - 1 && r.bottom > b.top + 1; };
        return { says: how.textContent, share: i ? Math.round(box(i).width / bar.clientWidth * 1000) / 1000 : 0, l: Math.round(b.left), w: Math.round(b.width), hit: hit(of) || hit(how), out: ink(how).right > innerWidth, lines: Math.max(...[of, how].map((e) => Math.round(ink(e).height / parseFloat(getComputedStyle(e).lineHeight)))) }; }) }; });
    // what the words say, worked out again: a percent or a multiple off, or one number to another
    const left = (s) => { const n = (s.replaceAll(',', '').match(/\d+/g) || []).map(Number); return /%/.test(s) ? 1 - n[0] / 100 : n.length === 1 ? 1 / n[0] : n[1] / n[0]; };
    const n = `shrunk ${w} ${L || '/en'}`;
    ok(`${n}: six bars, each as long as its words say`, m.rows.length === 6 && m.rows.every((r) => Math.abs(r.share - left(r.says)) < .01), JSON.stringify(m.rows));
    ok(`${n}: every outline starts and ends in the same place, and the words are on one line, clear of it`, m.rows.every((r) => r.l === m.rows[0].l && r.w === m.rows[0].w && r.w > 100 && !r.hit && !r.out && r.lines === 1) && m.over <= 0, JSON.stringify(m));
    await p.close();
  }
};

export default async () => {
  await day();
  await shrunk();
  await records();
};
