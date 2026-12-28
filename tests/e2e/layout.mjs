import { B, OUT, PAGES, sleep, ok, setPhase, mk, audit } from '../helpers.mjs';

// Every page, at four sizes: overflow, errors, screenshots, the frame (nav + footer) on every page
export default async () => {
  for (const [w, h, mobile] of [[1440, 900, false], [1024, 768, false], [768, 1024, true], [390, 844, true]]) {
    setPhase('layout ' + w);
    const p = await mk({ w, h, mobile });
    for (const path of PAGES) {
      await p.goto(B + path, { waitUntil: 'networkidle0' }); await sleep(400);
      const a = await p.evaluate(audit);
      ok(`layout ${w} ${path}: no horizontal overflow`, a.sw <= a.W + 1 && a.n === 0, `sw=${a.sw} W=${a.W} ${a.over.join(' | ')}`);
      await p.screenshot({ path: `${OUT}/shots/${w}-${path.replace(/\W+/g, '_') || 'home'}.png`, fullPage: true });
      const f = await p.evaluate(() => ({ vis: getComputedStyle(document.body).visibility, nav: document.querySelectorAll('.snav .links a').length, mail: !!document.querySelector('.snav a[href^="mailto:"]'), other: !!document.querySelector('.snav a.langto'), foot: !!document.querySelector('footer.site-foot .mail'), h1: document.querySelectorAll('h1').length }));
      ok(`frame ${w} ${path}: visible with the key; nav (Work, About, the other language, no Email) and the footer field; one h1`, f.vis === 'visible' && f.nav === 2 && !f.mail && f.other && f.foot && f.h1 === 1, JSON.stringify(f));
    }
    await p.close();
  }
};
