import { B, LISTED, sleep, ok, mk } from '../helpers.mjs';

// Margin notes under 1200px, where the number opens the note in place. Every note of every listed piece is opened, by
// finger and by keyboard: until 2026-12-27 a phone showed them one word to a line, because nothing had ever opened one
export default async () => {
  for (const [w, h] of [[390, 844], [820, 1180], [1024, 768]]) for (const l of ['', '/ko']) for (const s of LISTED) {
    const path = `${l}/writing/${s}/`, p = await mk({ w, h, mobile: w < 1024 });
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    const shut = await p.$$eval('.prose .sn', (ns) => ns.every((n) => getComputedStyle(n).display === 'none'));
    const refs = await p.$$('.prose .snref'), bad = [];
    for (const r of refs) {
      await r.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const b = await (await r.$('sup')).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
      w < 1024 ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y);
      const g = await r.evaluate((e) => {
        const n = e.nextElementSibling.nextElementSibling, q = n.getBoundingClientRect(), cs = getComputedStyle(n), blk = n.parentElement.getBoundingClientRect();
        const t = document.createRange(); t.selectNodeContents(n);
        return { n: e.textContent, open: e.nextElementSibling.checked && cs.display === 'block', w: Math.round(q.width), room: Math.round(blk.width), under: q.top >= e.getBoundingClientRect().top, lines: new Set([...t.getClientRects()].map((c) => Math.round(c.bottom / 8))).size, chars: n.textContent.length, side: document.documentElement.scrollWidth - innerWidth };
      });
      // as wide as its paragraph, and lines you can read: 12 characters at least on average (a word or two on a phone, never one)
      if (!g.open || g.w < g.room - 2 || !g.under || g.chars / g.lines < 12 || g.side > 0) bad.push(g);
    }
    ok(`notes ${w} ${path}: closed at first; a tap or click opens each one, as wide as its paragraph`, shut && refs.length > 0 && !bad.length, JSON.stringify({ n: refs.length, shut, bad }));
    await p.close();
  }
  // the keyboard: Tab stops on every number, the ring is on the number, Enter and Space open and close its note
  for (const path of ['/writing/the-sheet/', '/ko/writing/sola/']) {
    const p = await mk({ w: 820, h: 900 }); await p.goto(B + path, { waitUntil: 'networkidle0' });
    const n = await p.$$eval('.prose .snref', (r) => r.length), seen = [];
    for (let i = 0; i < 120 && seen.length < n; i++) {
      await p.keyboard.press('Tab');
      const at = () => p.evaluate(() => { const c = document.activeElement; if (!c.matches('.sntoggle')) return null; const r = c.previousElementSibling, q = r.getBoundingClientRect(); return { name: c.getAttribute('aria-label'), ring: getComputedStyle(r).outlineStyle, on: q.top >= 0 && q.bottom <= innerHeight, open: getComputedStyle(c.nextElementSibling).display === 'block' }; });
      if (!(await at())) continue;
      await sleep(100); const a = await at();
      await p.keyboard.press('Enter'); const b = await at(); await p.keyboard.press('Space'); const c = await at();
      seen.push({ ...a, enter: b.open, space: c.open });
    }
    const word = path.startsWith('/ko') ? '주석' : 'Note';
    ok(`notes ${path}: by keyboard, every number is a stop with its ring, Enter opens the note and Space closes it`, n > 0 && seen.length === n && seen.every((s, i) => s.name === `${word} ${i + 1}` && s.ring === 'solid' && s.on && !s.open && s.enter && !s.space), JSON.stringify(seen));
    await p.close();
  }
  // from 1200px the notes are all in the margin, so a number is no stop
  const p = await mk({ w: 1440, h: 900 }); await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
  ok('notes 1440: always open in the margin, and the numbers are no Tab stop', await p.evaluate(() => [...document.querySelectorAll('.prose .sntoggle')].every((c) => getComputedStyle(c).display === 'none' && getComputedStyle(c.nextElementSibling).display === 'block')));
  await p.close();
  await holding();
};

// The holding page's pen (2026-12-27): a word of the heading corrected, the address circled, and a note beside it whose arrow stops at the circle
async function holding() {
  const see = () => { const q = (s) => document.querySelector(s), R = (s) => { const r = q(s).getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; };
    const over = (a, b) => !!a && !!b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, rg = document.createRange(), lines = (s) => { rg.selectNodeContents(q(s)); return [...rg.getClientRects()].map((r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })); };
    const a = R('.mail a'), ring = R('.ring'), words = R('.note span'), arrow = R('.to') || R('.down'), was = R('.struck'), strike = R('.struck svg'), p = lines('main > p:not(.note)'), copy = R('.mail button');
    return { side: !!R('.to'), level: Math.abs((words.t + words.b) / 2 - (a.t + a.b) / 2), left: words.l - R('h1').l, arrow, ring, wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight,
      around: ring.l < a.l && ring.r > a.r && ring.l >= 0 && ring.r <= innerWidth, through: strike.l <= was.l && strike.r >= was.r && strike.t > was.t && strike.b < was.b,
      hits: [[words, ring], [words, a], [arrow, ring], [ring, copy], ...p.flatMap((l) => [[words, l], [arrow, l], [ring, l]])].filter(([x, y]) => over(x, y)).length }; };
  for (const [w, h, size] of [[320, 640], [390, 844], [820, 1180], [1024, 768], [1440, 900], [1920, 1080], [320, 640, 125], [390, 844, 125], [1440, 900, 125]]) {
    const p = await mk({ w, h, mobile: w < 768, reduced: true }); await p.goto(B + '/under-construction/', { waitUntil: 'networkidle0' });
    if (size) await p.evaluate((z) => { document.documentElement.style.fontSize = z + '%'; }, size); await p.evaluate(() => document.fonts.ready);
    const s = await p.evaluate(see), gap = s.side ? s.ring.l - s.arrow.r : s.ring.t - s.arrow.b;
    ok(`notes /under-construction/ ${w}${size ? ` at ${size}% text` : ''}: the pen note is by the address, its arrow stops at the circle, and no mark is on other words`, s.side === w >= 768 && (!s.side || (s.level < 4 && Math.abs(s.left) < 1)) && gap >= 0 && gap < 24 && s.around && s.through && !s.hits && s.wide <= 0 && (size || s.tall <= 0), JSON.stringify({ ...s, gap }));
    await p.close();
  }
  // the marks need no script and no motion, and the sentence is the corrected one wherever it's read
  const still = await mk({ reduced: true }), bare = await mk(); await bare.setJavaScriptEnabled(false);
  for (const [p, how] of [[still, 'reduced motion'], [bare, 'no script']]) {
    await p.goto(B + '/under-construction/', { waitUntil: 'networkidle0' }); await sleep(how === 'no script' ? 2400 : 0);
    const r = await p.evaluate(() => ['.struck svg', '.written', '.ring', '.to'].map((s) => { const e = document.querySelector(s), c = getComputedStyle(e); return e.getBoundingClientRect().width > 20 && !/100%/.test(c.clipPath) && (c.getPropertyValue('--turn') || '360deg') === '360deg' && e.getAnimations().every((a) => a.playState === 'finished'); }));
    ok(`notes /under-construction/: with ${how} every mark is there, finished`, r.every(Boolean), r.join());
  }
  const t = await still.evaluate(() => [document.querySelector('h1').textContent, document.title, document.querySelector('meta[name=description]').content]), ax = JSON.stringify(await still.accessibility.snapshot());
  ok('notes /under-construction/: the struck word is in no text a search or a screen reader gets', t[0] === 'Hi, I’m Sean. My new site is not ready yet.' && !/almost/.test(t.join() + ax) && /is not ready yet/.test(ax.replace(/"\},\{"role":"StaticText","name":"/g, '')), t[0] + ' ' + ax.slice(0, 400));
  await still.close(); await bare.close();
}
