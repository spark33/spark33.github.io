import { B, sleep, ok, setPhase, mk } from '../helpers.mjs';

// Recordings (2026-12-25): at rest a poster and one play button, no browser bar; a click or Enter plays it in place
const recordings = async () => {
  for (const [w, h, mobile] of [[1440, 900, false], [768, 1024, false], [390, 844, true]]) for (const L of ['', '/ko']) for (const path of ['/work/baze/', '/writing/the-sheet/']) {
    const p = await mk({ w, h, mobile }), tag = `play ${w} ${L}${path}`, low = /the-sheet/.test(path); // its poster has a card in the middle, so the button goes lower
    await p.goto(B + L + path, { waitUntil: 'networkidle0' });
    const state = () => p.evaluate((down) => { const v = document.querySelector('main video[poster]:not(.vid)'), f = v.closest('figure'), a = f.querySelector('a.vplay'), r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height].map(Math.round); };
      const s = a?.querySelector('svg').getBoundingClientRect(), b = v.getBoundingClientRect();
      return { controls: v.controls, paused: v.paused, t: v.currentTime, video: r(v), link: a && r(a), name: a?.textContent || '', hush: v.getAttribute('aria-hidden'), tab: v.getAttribute('tabindex'), href: a?.getAttribute('href') || '', off: s && Math.max(Math.abs(s.left + s.width / 2 - b.left - b.width / 2), Math.abs(s.top + s.height / 2 - b.top - b.height * down)), disc: s?.width, focus: document.activeElement === v, cap: r(f.querySelector('figcaption')) }; }, low ? .7 : .5);
    await p.evaluate(() => document.querySelector('a.vplay').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(200);
    const a = await state();
    ok(`${tag}: at rest it's the poster with one play button ${low ? 'below the board' : 'in the middle'}, as big as the picture, no browser bar`, !a.controls && a.paused && a.link?.join() === a.video.join() && a.off <= 1 && a.disc >= 44 && a.name.length > 40 && a.hush === 'true' && a.tab === '-1' && /\.mp4$/.test(a.href), JSON.stringify(a));
    if (/the-sheet/.test(path)) { const n = await p.evaluate(async () => { const v = document.querySelector('main video[poster]:not(.vid)'), i = new Image(); i.src = v.poster; await i.decode(); const b = v.getBoundingClientRect(), s = document.querySelector('a.vplay svg').getBoundingClientRect(), k = i.naturalWidth / b.width, c = document.createElement('canvas'); c.width = Math.round(s.width * k); c.height = Math.round(s.height * k);
      const g = c.getContext('2d'); g.drawImage(i, (s.left - b.left) * k, (s.top - b.top) * k, c.width, c.height, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let j = 0; j < d.length; j += 4) { const x = j / 4 % c.width - c.width / 2, y = Math.floor(j / 4 / c.width) - c.height / 2; if (Math.hypot(x, y) < c.width / 2 && d[j] + d[j + 1] + d[j + 2] < 480) ink++; } return ink; });
      ok(`${tag}: the button covers none of the poster's words`, n === 0, String(n)); }
    if (mobile) await p.tap('a.vplay'); else if (L) { await p.focus('a.vplay'); await p.keyboard.press(w === 768 ? 'Space' : 'Enter'); } else await p.click('a.vplay');
    await p.waitForFunction(() => document.querySelector('main video[poster]:not(.vid)').currentTime > .1, { timeout: 8000 }).catch(() => {});
    const z = await state();
    ok(`${tag}: one ${mobile ? 'tap' : L ? 'key press' : 'click'} plays it in place with the browser's controls; nothing moves`, z.controls && !z.paused && z.t > .1 && !z.link && z.focus && z.hush === null && z.tab === null && z.video.join() === a.video.join() && z.cap.join() === a.cap.join() && new URL(p.url()).pathname === L + path, JSON.stringify(z));
    await p.close();
  }
};

// The home's whiteboard keeps its box while it plays (its .play state shares the page with everything else)
const whiteboard = async () => {
  setPhase('play wb');
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await mk({ w, h, mobile: w < 768 }); await p.goto(B + '/', { waitUntil: 'networkidle0' });
    const box = () => p.evaluate(() => { const b = document.querySelector('.wb'), r = b.getBoundingClientRect(), n = b.nextElementSibling || b.parentElement.nextElementSibling; return { on: b.classList.contains('play') || b.classList.contains('done'), pos: getComputedStyle(b).position, at: [r.left, r.top + scrollY, r.width, r.height, n.getBoundingClientRect().top + scrollY].map(Math.round).join() }; });
    const a = await box(); await p.evaluate(() => document.querySelector('.wb').scrollIntoView({ block: 'center', behavior: 'instant' }));
    const during = []; for (let i = 0; i < 8; i++) { await sleep(60); during.push(await box()); } await sleep(1600); const z = await box();
    ok(`play ${w}: the whiteboard plays without leaving its place`, during.some((x) => x.on) && [...during, z].every((x) => x.at === a.at && x.pos === 'relative'), JSON.stringify([a, during, z]));
    await p.close();
  }
};

export default async () => {
  await recordings();
  await whiteboard();
};
