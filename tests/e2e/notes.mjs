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
      // as wide as its paragraph, and lines you can read: 12 characters at least on average (a word or two on a phone, never one). The number can count as a line of its own, so two lines say nothing
      if (!g.open || g.w < g.room - 2 || !g.under || (g.lines > 2 && g.chars / g.lines < 12) || g.side > 0) bad.push(g);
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

// The holding page's two marks (2026-12-27): a scribble under "isn't", and an arrow from "email me" to the address. Everything is on one left edge
async function holding() {
  const see = () => { const q = (s) => document.querySelector(s), box = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom }), R = (e) => box(e.getBoundingClientRect()), over = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    // the letters, not their line boxes: from the top of an l to the bottom of a y
    const words = (e, not) => { const o = [], w = document.createTreeWalker(e, 4), g = document.createRange(); while (w.nextNode()) { const n = w.currentNode; if (!n.data.trim() || not?.contains(n)) continue; const f = parseFloat(getComputedStyle(n.parentElement).fontSize); g.selectNodeContents(n); for (const r of g.getClientRects()) { const m = (r.top + r.bottom) / 2; if (r.width > 1) o.push({ l: r.left, r: r.right, t: m - .38 * f, b: m + .55 * f }); } } return o; };
    const pens = [...document.querySelectorAll('.pen path')], no = q('h1 [data-pen]'), ask = q('.ask'), mail = q('#mail'), em = parseFloat(getComputedStyle(no).fontSize);
    if (pens.length !== 3) return { pens: pens.length };
    const [scribble, bow, head] = pens.map(R), arrow = { l: Math.min(bow.l, head.l), t: Math.min(bow.t, head.t), r: Math.max(bow.r, head.r), b: Math.max(bow.b, head.b) }, n = R(no), a = R(mail), from = R(ask), text = words(mail)[0];
    const next = words(q('h1'), no).filter((r) => r.t > n.b - .3 * em); // the heading's lines under the scribble
    return { pens: 3, edges: [...new Set([q('.name'), q('h1'), q('main p'), mail, q('.meta')].map((e) => Math.round(R(e).l)))].length, wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight,
      under: scribble.t > n.t + .5 * (n.b - n.t) && scribble.b < n.b + .4 * em && scribble.l > n.l - .4 * em && scribble.r < n.r + .4 * em && scribble.r - scribble.l > .7 * (n.r - n.l), gap: text.t - head.b, starts: arrow.t - from.b, lands: head.l > a.l && head.r < a.r,
      hits: [...words(q('main p'), ask), ...words(q('.mail'))].filter((r) => over(r, arrow)).length + next.filter((r) => over(r, scribble)).length }; };
  for (const [w, h, size] of [[320, 640], [390, 844], [820, 1180], [1024, 768], [1440, 900], [1920, 1080], [320, 640, 125], [390, 844, 125], [820, 1180, 125], [1440, 900, 125]]) {
    const p = await mk({ w, h, mobile: w < 768, reduced: true }); await p.goto(B + '/under-construction/', { waitUntil: 'networkidle0' });
    if (size) await p.evaluate((z) => { document.documentElement.style.fontSize = z + '%'; }, size); await p.evaluate(() => document.fonts.ready); await sleep(150);
    const s = await p.evaluate(see);
    ok(`notes /under-construction/ ${w}${size ? ` at ${size}% text` : ''}: one left edge, the scribble is under "isn't", the arrow goes from "email me" to the address, and no mark is on other words`, s.pens === 3 && s.edges === 1 && s.under && s.lands && s.gap > 0 && s.gap < 32 && s.starts > -4 && s.starts < 32 && !s.hits && s.wide <= 0 && (size || s.tall <= 0), JSON.stringify(s));
    // the text got bigger after the marks were drawn: they're drawn again for it, the same as on a page that opened that way
    if (size) { const now = () => p.evaluate(() => [...document.querySelectorAll('.pen path')].map((x) => x.getAttribute('d')).join()), a = await now(); for (const v of ['40px', '']) { await p.evaluate((v) => { document.querySelector('main').style.paddingRight = v; }, v); await sleep(200); } ok(`notes /under-construction/ ${w} at ${size}% text: the marks were refitted`, a === await now(), a.length + ''); }
    await p.close();
  }
  // drawn once by the pen, there at once with reduced motion, and the plain version without script and on paper
  const paths = (p) => p.evaluate(() => [...document.querySelectorAll('.pen path')].map((x) => x.getAttribute('d') || '')), plain = (p) => p.evaluate(() => ({ line: getComputedStyle(document.querySelector('h1 [data-pen]')).textDecorationLine, pens: [...document.querySelectorAll('.pen')].filter((x) => x.getBoundingClientRect().width).length, gap: getComputedStyle(document.querySelector('.mail')).marginTop }));
  const still = await mk({ reduced: true }), moves = await mk(), bare = await mk(); await bare.setJavaScriptEnabled(false);
  for (const p of [still, moves, bare]) await p.goto(B + '/under-construction/', { waitUntil: 'networkidle0' });
  await moves.bringToFront(); await sleep(2600); const one = await paths(still), two = await paths(moves);
  ok('notes /under-construction/: the pen ends on the drawing reduced motion shows from the start', one.length === 3 && one.every((d) => d.length > 200) && one.join() === two.join(), one.map((d) => d.length) + ' ' + two.map((d) => d.length));
  const off = await plain(bare); await still.emulateMediaType('print'); const paper = await plain(still); await still.emulateMediaType(null);
  ok('notes /under-construction/: without script and on paper the word is underlined and no arrow is left over', [off, paper].every((r) => r.line === 'underline' && r.pens === 0 && r.gap === '24px'), JSON.stringify([off, paper]));
  const text = await still.evaluate(() => { const s = getSelection(); s.selectAllChildren(document.querySelector('main')); const t = s.toString(); s.removeAllRanges(); return [document.querySelector('h1').textContent, t]; }), ax = JSON.stringify(await still.accessibility.snapshot({ interestingOnly: false }));
  ok('notes /under-construction/: the marks are in nothing that is copied, searched or read aloud', text[0] === 'Hi, I’m Sean. My new site isn’t ready yet.' && text[1].includes('email me.') && !/"role":"(image|img|graphics[^"]*|SvgRoot)"/i.test(ax.slice(ax.indexOf('ready yet'))), text.join(' | '));
  for (const p of [still, moves, bare]) await p.close();
}
