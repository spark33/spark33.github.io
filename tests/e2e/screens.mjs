import { B, CARDS, EN, KO, LISTED, size, gone, sleep, ok, mk, audit, colLeft } from '../helpers.mjs';

// Real Baze screens, the case study's edges, tonight's moon, share cards per piece
export default async () => {
  for (const lang of ['', '/ko']) {
    const p = await mk();
    await p.goto(B + lang + '/work/baze/', { waitUntil: 'networkidle0' });
    const cs = await p.evaluate(async (colLeft) => {
      const cl = eval(colLeft);
      const imgs = [...document.querySelectorAll('.case :is(.fig, .screens) img')];
      for (const i of imgs) { i.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 250)); }
      const L = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().left) : null; };
      return { n: imgs.length, loaded: imgs.every((i) => i.complete && i.naturalWidth > 0), srcs: imgs.map((i) => i.getAttribute('src')), c1: Math.round(cl(1)), c3: Math.round(cl(3)), c9: Math.round(cl(9)), h1: L('.case h1'), h2: L('.case .essay-block h2'), lead: L('.case .lead'), p: L('.case .col-body p.measure'), fig: L('.case .col-body .fig'), glance: L('.case .glance'), tw: document.querySelectorAll('.case .towrite').length };
    }, colLeft.toString());
    const film = await p.evaluate(() => { const v = document.querySelector('.case video.film'); return { controls: v.controls, poster: !!v.poster, label: (v.getAttribute('aria-label') || '').length, src: v.getAttribute('src') }; });
    const fp = await p.evaluate(() => { scrollTo(0, 0); const f = document.querySelector('.page-head .headfig'), v = f?.querySelector('video').getBoundingClientRect(), g = document.querySelector('.page-head .glance').getBoundingClientRect(); return f ? { top: Math.round(v.top), left: Math.round(v.left), right: Math.round(v.right), g: Math.round(g.left), n: document.querySelectorAll('.case video.film').length } : null; });
    ok(`screens ${lang || '/'}: the film sits in the head, in the first screen, beside the glance card`, !!fp && fp.top < 900 && Math.abs(fp.left - cs.c1) <= 1 && fp.right <= fp.g && fp.n === 1, JSON.stringify(fp));
    ok(`screens ${lang || '/'}: the case study shows Baze's film as its poster, no control bar over it`, !film.controls && film.poster && film.label > 40 && /film\.mp4$/.test(film.src), JSON.stringify(film));
    const rows = await p.evaluate(() => { const top = (e) => { const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(), r = document.createRange(); r.selectNodeContents(t); return r.getBoundingClientRect().top; }; return [...document.querySelectorAll('.case .g-list > div')].map((d) => Math.round(top(d.querySelector('dd')) - top(d.querySelector('dt')))); });
    ok(`screens ${lang || '/'}: every fact on the glance card sits the same distance under its label, the link too`, rows.length === 6 && Math.max(...rows) - Math.min(...rows) <= 1, JSON.stringify(rows));
    const mine = await p.$eval('.case .g-list > div:nth-child(2) dd', (e) => e.textContent);
    ok(`screens ${lang || '/'}: the card says Sean's part`, mine.length > 40, mine);
    ok(`screens ${lang || '/'}: the case study has 10 real screens, all loaded, in its language`, cs.n === 10 && cs.srcs.filter((s) => /baze\/(studio|store|search)-/.test(s)).length === 7 && cs.srcs.filter((s) => /baze\/(studio|store|search)-/.test(s)).every((s) => /-en\.webp$/.test(s) === !lang) && cs.loaded && /picker/.test(cs.srcs[0]) && cs.srcs.filter((s) => /-(en|ko)\.webp$/.test(s)).every((s) => s.endsWith((lang ? 'ko' : 'en') + '.webp')), JSON.stringify(cs));
    ok(`screens ${lang || '/'}: case study on the three edges: name and headings on column 1, lead and body on column 3, the card on column 9`, Math.abs(cs.h1 - cs.c1) <= 6 && Math.abs(cs.h2 - cs.c1) <= 1 && [cs.lead, cs.p, cs.fig].every((x) => Math.abs(x - cs.c3) <= 1) && Math.abs(cs.glance - cs.c9) <= 1, JSON.stringify(cs));
    ok(`screens ${lang || '/'}: nothing on it is still to be written`, cs.tw === 0, JSON.stringify(cs));
    await p.close();
  }
  // the footer's moon: tonight's phase, lit side filled in the field's colour
  { const p = await mk();
    await p.goto(B + '/', { waitUntil: 'networkidle0' });
    const m = await p.evaluate(() => { const s = document.querySelector('.site-foot svg.moon'), c = s.querySelector('circle'), pth = s.querySelector('path'); return { d: pth.getAttribute('d'), lit: getComputedStyle(pth).fill, ring: getComputedStyle(c).stroke, dark: getComputedStyle(c).fill, field: getComputedStyle(document.querySelector('.site-foot')).backgroundColor }; });
    ok('moon: the footer moon draws tonight\'s lit side in the field\'s ink, the rest open', /^M /.test(m.d) && m.lit === 'rgb(255, 255, 255)' && m.dark === 'none' && m.field === 'rgb(0, 120, 191)', JSON.stringify(m));
    await p.close(); }
  // every piece has its own share card, in its language, and the file is there; so do the case study and the resumes
  // what each card says (scripts/og-cards.json, written with the pictures) is still what its page says
  const p = await mk();
  for (const path of [...EN, ...KO].filter((x) => /\/work\/(?!baze)[a-z]/.test(x))) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const og = await p.evaluate(() => ({ img: document.querySelector('meta[property="og:image"]').content, tw: document.querySelector('meta[name="twitter:image"]').content, alt: document.querySelector('meta[property="og:image:alt"]').content, ld: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find((n) => n['@type'] === 'BlogPosting')?.image, title: document.querySelector('meta[property="og:title"]').content.split(' · ')[0], dek: document.querySelector('meta[name=description]').content }));
    const slug = path.split('/').filter(Boolean).pop(), want = `/og/${path.startsWith('/ko/') ? 'ko/' : ''}${slug}.jpg`;
    const lost = await gone(CARDS[want], p), r = await fetch(B + want), bytes = r.ok ? (await r.arrayBuffer()).byteLength : 0;
    ok(`share card ${path}: its own image, file present`, new URL(og.img).pathname === want && og.tw === og.img && og.ld === og.img && og.alt.length > 10 && CARDS[want].title === og.title && [undefined, og.dek].includes(CARDS[want].dek) && !lost.length && await size(want) === '1200x630' && r.status === 200 && /jpeg/.test(r.headers.get('content-type') || '') && bytes > 10000, JSON.stringify({ ...og, status: r.status, bytes, card: CARDS[want], lost }));
    const pic = `/strip/${slug}-${path.startsWith('/ko/') ? 'ko' : 'en'}.webp`; // its picture on the home: what's drawn in it is still what the piece says
    if (CARDS[pic]) { const off = await gone(CARDS[pic], p); ok(`strip picture ${path}: still says what the piece says`, !off.length && CARDS[pic].title === og.title, JSON.stringify(off)); }
  }
  for (const [path, want] of [['/', '/og.png'], ['/ko/', '/og-ko.png'], ['/work/baze/', '/og/baze.jpg'], ['/ko/work/baze/', '/og/ko/baze.jpg']]) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const og = await p.evaluate(() => ({ img: document.querySelector('meta[property="og:image"]').content, tw: document.querySelector('meta[name="twitter:image"]').content, h1: document.querySelector('h1').innerText, alt: document.querySelector('meta[property="og:image:alt"]').content, lead: document.querySelector('.lead .dek')?.innerText || '' }));
    const { title, dek = '' } = CARDS[want], flat = (s) => s.replace(/[\s\u2060]+/g, '');
    ok(`share card ${path}: its own image, and the card says what the page says`, og.img.endsWith(want) && og.tw === og.img && (dek ? flat(og.h1).endsWith(flat(title)) && flat(og.lead).endsWith(flat(dek)) : og.alt === title) && await size(want) === '1200x630', JSON.stringify({ ...og, card: CARDS[want] }));
  }
  // /ko/ pages describe themselves in Korean to search and link previews (meta, og, twitter, JSON-LD) and share the Korean card
  for (const path of ['/ko/', '/ko/work/baze/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const k = await p.evaluate(() => { const c = (s) => document.querySelector(s)?.content || ''; const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find((n) => /ProfilePage|Article/.test(n['@type'])); return { d: c('meta[name=description]'), og: c('meta[property="og:description"]'), tw: c('meta[name="twitter:description"]'), alt: c('meta[property="og:image:alt"]'), twAlt: c('meta[name="twitter:image:alt"]'), img: c('meta[property="og:image"]'), ld: ld?.description || '' }; });
    const ko = (s) => /[가-힣]/.test(s);
    ok(`ko meta ${path}: description, og, twitter, image alt and JSON-LD are Korean; Korean card`, [k.d, k.og, k.tw, k.alt, k.twAlt, k.ld].every(ko) && /\/og-ko\.png$|\/og\/ko\/baze\.jpg$/.test(k.img), JSON.stringify(k));
  }
  // on a phone (2026-12-31): Studio shows a part big enough to read, the Store its whole page, so a before and its after can be compared; a tap still opens it bigger
  for (const L of ['', '/ko']) {
    const p = await mk({ w: 390, h: 844, mobile: true }); await p.goto(B + L + '/work/baze/', { waitUntil: 'networkidle0' });
    const c = await p.evaluate(async () => { const o = []; for (const i of document.querySelectorAll('.case .screens img')) { i.loading = 'eager'; await i.decode(); const b = i.getBoundingClientRect(), f = new Image(); f.src = i.currentSrc; await f.decode();
      o.push({ f: i.currentSrc.split('/').pop(), cut: /-phone\.webp$/.test(i.currentSrc), w: Math.round(b.width), nat: f.naturalWidth, shape: Math.abs(b.width / b.height - f.naturalWidth / f.naturalHeight) < .02 }); } return o; });
    const of = (k) => c.filter((x) => x.f.startsWith(k)), store = [...of('store'), ...of('search')];
    ok(`screens 390 ${L || '/en'}: Studio's three show their phone cut, the Store's four the whole page, none of them stretched`, of('studio').length === 3 && of('studio').every((x) => x.cut) && store.length === 4 && store.every((x) => !x.cut && x.nat === 1200) && c.every((x) => x.shape && x.w === c[0].w), JSON.stringify(c));
    const v = await p.evaluate(async () => { const a = document.querySelector('.case .screens a.zoom[href*="store-before"]'); a.scrollIntoView({ block: 'center', behavior: 'instant' }); a.click(); const i = document.querySelector('.viewer img'); await i.decode(); return [Math.round(i.getBoundingClientRect().width), innerWidth, i.naturalWidth]; });
    ok(`screens 390 ${L || '/en'}: a tap on the old Store opens it at least twice the screen's width`, v[0] >= 2 * v[1] - 1 && v[2] === 1200, v.join()); await p.close();
  }
  for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
    const s = await mk({ w, h, mobile });
    await s.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
    await s.evaluate(async () => { for (const i of document.querySelectorAll('.case :is(.fig, .screens) img')) { i.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 200)); } scrollTo(0, 0); }); await sleep(400);
    const a = await s.evaluate(audit); ok(`screens ${w}: case study has no overflow`, a.sw <= a.W + 1 && a.n === 0, a.over.join(' | '));
    await s.close();
  }

  // nothing says it's unfinished: no box to fill, no draft label, in the text or in what search engines read
  for (const path of ['/', '/work/baze/', '/work/', '/about/', ...LISTED.map((x) => `/work/${x}/`)].flatMap((x) => [x, '/ko' + x])) {
    await p.goto(B + path, { waitUntil: 'load' });
    const m = await p.evaluate(() => ({ boxes: document.querySelectorAll('.towrite, .todo, .slot').length,
      said: [...document.querySelectorAll('.meta, .me, .sec-head, .page-head, .prose > p:last-child, script[type="application/ld+json"]')].map((e) => e.textContent).join(' ').match(/\bdraft\w*|to write:|placeholder|초고|초안|작성 예정/gi) }));
    ok(`${path}: nothing on it says it's a draft`, !m.boxes && !m.said, JSON.stringify(m));
  }
  await p.close();
};
