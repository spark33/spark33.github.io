import { B, OUT, CARDS, PAGES, size, gone, sleep, browser, ok, mk, audit } from '../helpers.mjs';

// Resume (2026-12-15): /resume/ (engineering) and /resume/pm/ open for anyone with the link, no preview key, no
// moonrise; noindex; one column with standard headings; each has its own PDF; nothing on the site links to them
export default async () => {
  const RES = [
    { path: '/resume/', pdf: '/resume/sean-park-resume.pdf', line: 'Frontend lead for AI products', not: '6-business-day release cycle' },
    { path: '/resume/pm/', pdf: '/resume/pm/sean-park-resume-pm.pdf', line: 'Product and frontend lead for a multi-LLM AI platform', not: '290 TypeScript errors' },
  ];
  const ctx = await browser.createBrowserContext(); // a visitor without the key
  for (const r of RES) {
    for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
      for (const theme of ['light', 'dark']) {
        const p = await mk({ w, h, mobile, theme, key: false, intro: true, ctx });
        await p.goto(B + r.path, { waitUntil: 'networkidle0' }); await sleep(400);
        const s = await p.evaluate(() => ({ url: location.pathname, vis: getComputedStyle(document.body).visibility, cls: document.documentElement.className,
          loader: !!document.querySelector('.loader,.rail,.colophon'), bg: getComputedStyle(document.documentElement).backgroundColor, fg: getComputedStyle(document.querySelector('.cv h1')).color,
          fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`).sort().join() }));
        ok(`resume ${r.path} ${w} ${theme}: opens without the preview key, no moonrise, no rail or footer`, s.url === r.path && s.vis === 'visible' && !/gated|intro/.test(s.cls) && !s.loader, JSON.stringify(s));
        // site v2's look (2026-12-23): white paper and ink even for a visitor who saved the old dark theme, and Host Grotesk
        ok(`resume ${r.path} ${w} ${theme}: white and ink whatever theme was saved, in Host Grotesk`, s.bg === 'rgb(255, 255, 255)' && s.fg === 'rgb(17, 17, 17)' && s.fonts === 'Host Grotesk Static 400,Host Grotesk Static 600', JSON.stringify(s));
        const a = await p.evaluate(audit);
        ok(`resume ${r.path} ${w} ${theme}: no horizontal overflow`, a.sw <= a.W + 1 && a.n === 0, `sw=${a.sw} W=${a.W} ${a.over.join(' | ')}`);
        // dates: on desktop they share the grid's column 10, each on its org's baseline; on phones under the org
        const d = await p.evaluate(() => [...document.querySelectorAll('.cv h3')].map((h) => {
          // a zero-size inline-block sits on its line's baseline, so its top is the baseline
          const base = (el) => { const m = document.createElement('i'); m.style.cssText = 'display:inline-block;width:0;height:0'; el.prepend(m); const y = m.getBoundingClientRect().top; m.remove(); return y; };
          const b = h.querySelector('.org b'), w = h.querySelector('.when'), o = b.getBoundingClientRect(), t = w.getBoundingClientRect(), c = document.querySelector('.cv-sec').getBoundingClientRect();
          const col = (c.width - 11 * 24) / 12, c10 = c.left + 9 * (col + 24);
          return { c10: Math.round(t.left - c10), dy: Math.round((base(w) - base(b)) * 10) / 10, under: t.top >= o.bottom - 1, left: Math.round(t.left - c.left) }; }));
        ok(`resume ${r.path} ${w} ${theme}: dates line up`, d.length === 4 && d.every((x) => w > 767 ? x.c10 === 0 && Math.abs(x.dy) <= 0.5 : x.under && x.left === 0), JSON.stringify(d));
        await p.screenshot({ path: `${OUT}/shots/resume${r.path.replace(/\W+/g, '_')}${w}-${theme}.png`, fullPage: true });
        await p.close();
      }
    }
    const p = await mk({ key: false, ctx });
    await p.goto(B + r.path, { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => ({ robots: [...document.querySelectorAll('meta[name=robots]')].map((x) => x.content), h1: [...document.querySelectorAll('h1')].map((x) => x.textContent),
      h2: [...document.querySelectorAll('h2')].map((x) => x.textContent), line: document.querySelector('.cv-line').textContent, text: document.querySelector('main').innerText,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')), dl: document.querySelector('a.cv-dl')?.getAttribute('href'), dlName: document.querySelector('a.cv-dl')?.getAttribute('download'),
      imgs: document.querySelectorAll('main img, main svg, main canvas').length }));
    // the link opens for anyone, so its preview matters today: its own card, saying the line this version leads with
    const sc = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]')].map((e) => [e.getAttribute('property') || e.name, e.content])));
    const want = r.path === '/resume/' ? '/og/resume.jpg' : '/og/resume-pm.jpg', lost = await gone(CARDS[want], p);
    ok(`resume ${r.path}: a share card of its own, with the page's line and jobs`, sc['og:image'] === 'https://seanpark.page' + want && sc['og:url'] === 'https://seanpark.page' + r.path && sc['twitter:card'] === 'summary_large_image' && /^Sean Park/.test(sc['og:title']) && sc['og:description'].includes(m.line) && CARDS[want].title === m.line && !lost.length && await size(want) === '1200x630', JSON.stringify({ ...sc, card: CARDS[want], lost }));
    ok(`resume ${r.path}: noindex`, m.robots.length === 1 && m.robots[0] === 'noindex', JSON.stringify(m.robots));
    ok(`resume ${r.path}: one h1 and the standard headings, real text, no images`, m.h1.join() === 'Sean Park' && m.h2.join() === 'Experience,Education,Skills' && m.line.startsWith(r.line) && m.imgs === 0, JSON.stringify({ h1: m.h1, h2: m.h2, line: m.line, imgs: m.imgs }));
    ok(`resume ${r.path}: only its own version`, !m.text.includes(r.not) && !m.links.some((h) => /^\/resume\/(pm\/)?$/.test(h)), JSON.stringify(m.links));
    // job headers (2026-12-22): the right-hand side is the dates alone, so a parser that splits at the date doesn't
    // read the city into the title; the city sits with the org
    const hd = await p.evaluate(() => [...document.querySelectorAll('.cv h3')].map((h) => [h.querySelector('.org').textContent, h.querySelector('.when').textContent]));
    ok(`resume ${r.path}: job headers keep only the dates on the right`, hd.length === 4 && hd.every(([, w]) => /^(\w{3} )?\d{4} – ((\w{3} )?\d{4}|Present)$/.test(w)) && hd[0][0].startsWith('Mindlogic, Seoul · '), JSON.stringify(hd));
    // typographic marks (2026-12-23): ’ and ×, and no → (not in the resume's fonts, so it would print in another one)
    ok(`resume ${r.path}: typographic marks`, !/['→]|\dx\b/.test(m.text), (m.text.match(/.{0,12}(['→]|\dx\b).{0,6}/g) || []).join(' | '));
    // a bullet's wrapped lines start where its first line does
    const hang = await p.evaluate(() => [...document.querySelectorAll('.cv-job li')].map((li) => { const g = document.createRange(); g.selectNodeContents(li); const x = [...g.getClientRects()].map((q) => q.left); return Math.max(...x) - Math.min(...x); }));
    ok(`resume ${r.path}: bullets hang straight`, hang.length > 5 && hang.every((x) => x <= 0.6), hang.map((x) => x.toFixed(1)).join(' '));
    ok(`resume ${r.path}: links shown as plain text`, /Seoul\s+seanpark1107@gmail\.com\s+seanpark\.page\s+github\.com\/spark33\s+linkedin\.com\/in\/spark6/.test(m.text));
    const res = await fetch(B + m.dl), buf = Buffer.from(await res.arrayBuffer());
    ok(`resume ${r.path}: Download PDF points at its PDF, which is there`, m.dl === r.pdf && !!m.dlName && res.status === 200 && buf.subarray(0, 5).toString() === '%PDF-', `${m.dl} ${res.status} ${buf.length}B`);
    // print: the button and any chrome are gone, and the dates move to the right edge of the one column
    await p.evaluate(() => { localStorage.setItem('theme', 'dark'); }); await p.reload({ waitUntil: 'networkidle0' }); await p.emulateMediaType('print');
    await p.setViewport({ width: 691, height: 960 }); // the paper's own column (7.2in): narrower than the phone breakpoint
    const pr = await p.evaluate(() => ({ btn: getComputedStyle(document.querySelector('.cv-dl')).display, bg: getComputedStyle(document.documentElement).backgroundColor, fg: getComputedStyle(document.querySelector('.cv h1')).color,
      dates: [...document.querySelectorAll('.cv h3')].map((h) => Math.round(h.closest('.cv-sec').getBoundingClientRect().right - h.querySelector('.when').getBoundingClientRect().right)), body: parseFloat(getComputedStyle(document.querySelector('main.cv')).fontSize) }));
    ok(`resume ${r.path}: print hides the button and prints light`, pr.btn === 'none' && pr.bg === 'rgb(255, 255, 255)' && pr.fg === 'rgb(17, 17, 17)', JSON.stringify(pr));
    ok(`resume ${r.path}: printed dates end on the right edge`, pr.dates.length === 4 && pr.dates.every((x) => x === 0), pr.dates.join());
    ok(`resume ${r.path}: prints at its own body size`, Math.abs(pr.body - 13) < 0.1, `${pr.body}px`); // 9.75pt
    const pdf = await p.pdf({ format: 'letter', preferCSSPageSize: true, printBackground: false });
    const pages = (Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    ok(`resume ${r.path}: prints on one page`, pages === 1, `pages=${pages}`);
    await p.evaluate(() => localStorage.removeItem('theme'));
    await p.close();
  }
  await ctx.close();
  // not linked from anywhere, and kept out of the sitemap, the feed and llms.txt
  const linked = [];
  for (const path of [...PAGES, '/under-construction/']) { const html = await (await fetch(B + path)).text(); if (/href="[^"]*\/resume\//.test(html)) linked.push(path); }
  ok('resume: no page on the site links to it', linked.length === 0, linked.join(', '));
  const feeds = [];
  for (const ep of ['/sitemap.xml', '/rss.xml', '/llms.txt', '/llms-full.txt']) if ((await (await fetch(B + ep)).text()).includes('/resume')) feeds.push(ep);
  ok('resume: not in the sitemap, RSS or llms.txt', feeds.length === 0, feeds.join(', '));
  // the rest of the site is still gated
  { const c2 = await browser.createBrowserContext(), p = await c2.newPage();
    await p.goto(B + '/work/baze/').catch(() => {}); await sleep(1500);
    ok('resume: the rest of the site stays behind the gate', p.url().endsWith('/under-construction/'), p.url());
    await c2.close(); }
};
