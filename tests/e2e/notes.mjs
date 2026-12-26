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
      await sleep(400); const a = await at(); // the page scrolls to it smoothly
      await p.keyboard.press('Enter'); const b = await at(); await p.keyboard.press('Space'); const c = await at();
      seen.push({ ...a, on: a.on, enter: b.open, space: c.open });
    }
    const word = path.startsWith('/ko') ? '주석' : 'Note';
    ok(`notes ${path}: by keyboard, every number is a stop with its ring, Enter opens the note and Space closes it`, n > 0 && seen.length === n && seen.every((s, i) => s.name === `${word} ${i + 1}` && s.ring === 'solid' && s.on && !s.open && s.enter && !s.space), JSON.stringify(seen));
    await p.close();
  }
  // from 1200px the notes are all in the margin, so a number is no stop
  const p = await mk({ w: 1440, h: 900 }); await p.goto(B + '/writing/the-sheet/', { waitUntil: 'networkidle0' });
  ok('notes 1440: always open in the margin, and the numbers are no Tab stop', await p.evaluate(() => [...document.querySelectorAll('.prose .sntoggle')].every((c) => getComputedStyle(c).display === 'none' && getComputedStyle(c.nextElementSibling).display === 'block')));
  await p.close();
};
