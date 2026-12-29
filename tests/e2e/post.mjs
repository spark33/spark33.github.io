import { B, ok, mk, colLeft } from '../helpers.mjs';

// A piece: the head (title as the claim, dek as the lead, the facts line, the glance card), the prose on the grid
export default async () => {
  const p = await mk({ w: 1024, h: 768 });
  await p.goto(B + '/work/sola/', { waitUntil: 'networkidle0' });
  const wd = await p.$eval('.post .prose > p', (e) => Math.round(e.getBoundingClientRect().width));
  ok('1024: post text column is readable', wd >= 480 && wd <= 660, 'width=' + wd);
  ok('post: the nav marks Work as the page you are in', await p.$eval('.snav [aria-current="page"]', (a) => a.getAttribute('href')) === '/work/');
  ok('post: no TL;DR on the page (the dek says it)', !(await p.$('.post .tldr')));
  ok('post: no breadcrumb, rail or % read (the nav says where you are)', await p.evaluate(() => !document.querySelector('.crumbs,.rail,#pct') && !/% read/.test(document.body.textContent)));
  await p.close();
  // the title is at title size (48 at 1440), at most three lines; the dek is the lead on column 3 (2026-12-29; 4 before)
  for (const w of [1440, 1920]) for (const path of ['/work/palette/', '/ko/work/palette/', '/work/the-sheet/']) {
    const p = await mk({ w, h: 900 });
    await p.goto(B + path, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate((colLeft) => { const cl = eval(colLeft); const h = document.querySelector('.post h1'), d = document.querySelector('.post .dek'), lh = parseFloat(getComputedStyle(h).lineHeight);
      return { fs: parseFloat(getComputedStyle(h).fontSize), lines: Math.round(h.getBoundingClientRect().height / lh), h1L: Math.round(h.getBoundingClientRect().left - cl(1)), dekL: Math.round(d.getBoundingClientRect().left - cl(3)) }; }, colLeft.toString());
    ok(`post ${w} ${path}: the title is at title size (48, ≤ 3 lines) on column 1, the dek on column 3`, Math.abs(r.fs - 48) < .1 && r.lines <= 3 && Math.abs(r.h1L) <= 6 && Math.abs(r.dekL) <= 1, JSON.stringify(r));
    await p.close();
  }
  // wide screens: the glance card on column 9 beside the dek, the facts line under the dek, margin notes in the margin (10-12)
  for (const w of [1200, 1440]) {
    const p = await mk({ w, h: 900 });
    for (const path of ['/work/the-sheet/', '/work/palette/', '/work/redesign-skill/', '/work/sola/', '/work/data-model/', '/ko/work/the-sheet/', '/ko/work/palette/', '/ko/work/sola/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const g = await p.evaluate((colLeft) => { const cl = eval(colLeft); const r = (s) => document.querySelector(s)?.getBoundingClientRect(); const d = r('.post .dek'), m = r('.post .pside'), gl = r('.post .glance');
        const first = document.querySelector('.pspec, .pbody').getBoundingClientRect();
        return { dekL: Math.round(d.left), metaL: Math.round(m.left), metaT: Math.round(m.top - d.bottom), col9: Math.round(cl(9)), gl: gl ? { l: Math.round(gl.left), t: Math.round(gl.top), b: Math.round(gl.bottom), dekR: Math.round(d.right) } : null, headB: Math.round(Math.max(m.bottom, gl ? gl.bottom : 0)), next: Math.round(first.top) }; }, colLeft.toString());
      ok(`${w} ${path}: the facts line sits under the dek, on the dek's edge`, Math.abs(g.metaL - g.dekL) <= 1 && g.metaT >= 0 && g.metaT < 80, JSON.stringify(g));
      if (g.gl) ok(`${w} ${path}: at a glance sits on column 9, beside the dek, and the head ends before the piece starts`, Math.abs(g.gl.l - g.col9) <= 1 && g.gl.l >= g.gl.dekR && g.headB < g.next, JSON.stringify(g));
      const c = await p.evaluate(() => { const a = document.querySelector('.post .glance'); if (!a) return null; const cs = getComputedStyle(a), f = a.querySelector('.g-fig'), dd = a.querySelector('dd');
        return { bg: cs.backgroundColor, page: getComputedStyle(document.body).backgroundColor, rule: cs.borderTopWidth, fig: f ? parseFloat(getComputedStyle(f).fontSize) : 0, dd: dd ? parseFloat(getComputedStyle(dd).fontSize) : 14, rows: a.querySelectorAll('dt').length }; });
      if (c) ok(`${w} ${path}: at a glance is a card of its own (its own paper under an ink rule), led by the piece's figure when it has one`, c.bg !== c.page && !/rgba\(0, 0, 0, 0\)/.test(c.bg) && c.rule === '2px' && (c.fig === 0 || c.fig >= c.dd * 1.8) && c.rows >= 1, JSON.stringify(c));
    }
    const sn = await p.evaluate(() => { const n = document.querySelector('.sn'), t = n?.closest('p,li'); if (!n) return null; const r = n.getBoundingClientRect(), pr = t.getBoundingClientRect(); return { l: Math.round(r.left), w: Math.round(r.width), pr: Math.round(pr.right), vis: getComputedStyle(n).display }; });
    ok(`${w}: margin notes sit in the margin, right of the text`, !!sn && sn.vis !== 'none' && sn.l >= sn.pr && sn.w >= 180, JSON.stringify(sn));
    await p.close();
  }
  { const p = await mk({ w: 390, h: 844, mobile: true });
    for (const path of ['/work/sola/', '/work/the-sheet/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const g = await p.evaluate(() => { const r = (s) => document.querySelector(s)?.getBoundingClientRect(), d = r('.post .dek'), m = r('.post .pside'), a = r('.post .glance'), nx = document.querySelector('.pspec, .pbody').getBoundingClientRect();
        return a ? { l: Math.round(a.left), dekL: Math.round(d.left), t: Math.round(a.top), dekB: Math.round(d.bottom), b: Math.round(a.bottom), nextT: Math.round(nx.top), rows: document.querySelectorAll('.post .glance dt').length, sw: document.documentElement.scrollWidth, metaT: Math.round(m.top) } : null; });
      ok(`390 ${path}: at a glance stacks under the dek, above what follows`, !!g && Math.abs(g.l - g.dekL) <= 1 && g.t > g.dekB && g.b < g.nextT && g.rows >= 3 && g.sw <= 390, JSON.stringify(g));
    }
    await p.close(); }

  // the margin lines up with the text (2026-11-30): each note's first baseline on its reference line's, nothing in the
  // margin running past the block it belongs to, a diagram's caption ending on the diagram's bottom edge, and a figure that
  // spans text and margin having its caption under it, on the text edge. Baselines come from glyph boxes (a glyph's box
  // ends d·font-size under its baseline; d is measured on the first paragraph with a zero-size probe).
  for (const w of [1440, 1920]) {
    const p = await mk({ w, h: 900 });
    for (const path of ['/work/the-sheet/', '/work/palette/', '/work/redesign-skill/', '/work/sola/', '/work/data-model/', '/ko/work/the-sheet/', '/ko/work/palette/', '/ko/work/redesign-skill/']) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const a = await p.evaluate(() => {
        const chars = (root) => { const t = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; let n; while ((n = t.nextNode())) for (let i = 0; i < n.data.length; i++) if (n.data[i].trim()) out.push([n, i]); return out; };
        const box = ([n, i]) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); };
        const fs = ([n]) => parseFloat(getComputedStyle(n.parentElement).fontSize);
        const p0 = document.querySelector('.post .prose > p'), pr = document.createElement('span'); pr.style.cssText = 'display:inline-block;width:0;height:0'; p0.prepend(pr);
        const c0 = chars(p0)[0], d = (box(c0).bottom - pr.getBoundingClientRect().bottom) / fs(c0); pr.remove();
        const base = (c) => box(c).bottom - d * fs(c), r1 = (x) => Math.round(x * 10) / 10;
        const out = { d: r1(d), notes: [], caps: [], wide: [] };
        document.querySelectorAll('.prose .sn').forEach((sn) => {
          const ref = sn.previousElementSibling?.previousElementSibling, blk = sn.parentElement, before = chars(blk).filter(([n]) => ref.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING).pop(), first = chars(sn).find(([n]) => !n.parentElement.closest('sup'));
          // a note can't start while the note above it in the same paragraph is still there: then it waits for the next line
          const prev = [...blk.querySelectorAll(':scope>.sn')].filter((x) => x !== sn && x.compareDocumentPosition(sn) & Node.DOCUMENT_POSITION_FOLLOWING).pop(), lh = parseFloat(getComputedStyle(blk).lineHeight);
          const o = base(first) - base(before), pushed = !!prev && prev.getBoundingClientRect().bottom > box(before).top + 4 && Math.abs(o - Math.round(o / lh) * lh) <= 2;
          out.notes.push([r1(pushed ? 0 : o), Math.round(sn.getBoundingClientRect().bottom - blk.getBoundingClientRect().bottom), pushed]);
        });
        const tl = p0.getBoundingClientRect().left;
        document.querySelectorAll('.prose figure, .pbody > .lead figure').forEach((f) => {
          const c = f.querySelector(':scope>figcaption'); if (!c) return; const fr = f.getBoundingClientRect(), cr = c.getBoundingClientRect();
          if (cr.left >= fr.right - 1) out.caps.push([r1(base(chars(c).pop()) - fr.bottom), cr.top >= fr.top - 1]);
          else if (!f.closest('.pbody > .lead')) out.wide.push(r1(cr.left - tl));
        });
        return out;
      });
      const bad = (xs) => xs.filter((x) => Math.abs(x) > 2);
      ok(`margin ${w} ${path}: each note sits on its reference line and ends within its paragraph`, a.notes.every(([o, past]) => Math.abs(o) <= 2 && past <= 0), JSON.stringify(a.notes));
      ok(`margin ${w} ${path}: a diagram's caption ends on its bottom edge, and starts below its top`, a.caps.every(([o, inside]) => Math.abs(o) <= 2 && inside), JSON.stringify(a.caps));
      ok(`margin ${w} ${path}: a figure's caption is under it, on the text edge`, bad(a.wide).length === 0, JSON.stringify(a.wide));
    }
    await p.close();
  }
  // the lead picture: the frontmatter's lead (or the first picture) opens the page across the grid, after the head, and
  // isn't repeated in the body; a piece without a picture (or one that opens with its live demo) has none
  { const p = await mk({ w: 1440, h: 900 });
    for (const [path, src] of [['/work/the-sheet/', 'board.webp'], ['/ko/work/the-sheet/', 'board.webp'], ['/work/palette/', 'baze-co-en.webp'], ['/ko/work/palette/', 'baze-co.webp'], ['/work/data-model/', 'wrapped.webp'], ['/ko/work/data-model/', 'wrapped.webp'], ['/work/redesign-skill/', 'calendar-before-en.webp'], ['/ko/work/redesign-skill/', 'calendar-before.webp'], ['/work/sola/', null]]) {
      await p.goto(B + path, { waitUntil: 'networkidle0' });
      const l = await p.evaluate((src) => { const lead = document.querySelector('.pbody > .lead'), head = document.querySelector('.essay-head'), pr = document.querySelector('.post .prose');
        return { lead: !!lead, has: !!lead && !!src && !!lead.querySelector(`img[src*="${src}"]`), dup: !!src && [src, src.replace('-en.webp', '.jpg'), src.replace('-en', '')].some((s) => pr.querySelector(`img[src*="${s}"]`)), order: lead ? !!(head.compareDocumentPosition(lead) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(lead.compareDocumentPosition(pr) & Node.DOCUMENT_POSITION_FOLLOWING) : null, w: lead ? Math.round(lead.querySelector('figure').getBoundingClientRect().width) : 0 }; }, src);
      ok(`lead ${path}: ${src ? 'opens with ' + src + ' across the page, after the head, not repeated' : 'no lead picture'}`, src ? l.has && !l.dup && l.order && l.w > 900 : !l.lead, JSON.stringify(l));
    }
    await p.close(); }
  // big screens: the grid stops at 1440 and stays centred; the text column stays one measure; figures run from the text's edge to column 12
  { const p = await mk({ w: 1920, h: 1080 });
    await p.goto(B + '/work/the-sheet/', { waitUntil: 'networkidle0' });
    const g = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const w = document.querySelector('.pbody'), cs = getComputedStyle(w), wr = w.getBoundingClientRect(), L = wr.left + parseFloat(cs.paddingLeft), R = wr.right - parseFloat(cs.paddingRight), pr = r('.post .prose > p'), f = r('.prose figure.flow'), c3 = L + (R - L + 24) / 6;
      return { L: Math.round(L), R: Math.round(R), textW: Math.round(pr.width), textL: Math.round(pr.left - c3), figL: Math.round(f.left - c3), figR: Math.round(f.right), sw: document.documentElement.scrollWidth }; });
    ok('1920: the grid is centred, the text column stays one measure on column 3, figures run from there to the grid\'s right edge', Math.abs(g.L - (1920 - g.R)) <= 1 && g.textW >= 600 && g.textW <= 660 && Math.abs(g.textL) <= 1 && Math.abs(g.figL) <= 1 && Math.abs(g.figR - g.R) <= 1 && g.sw === 1920, JSON.stringify(g));
    await p.close(); }
};
