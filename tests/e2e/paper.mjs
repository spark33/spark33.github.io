import { B, ok, mk } from '../helpers.mjs';

// One paper (v2 has no dark theme): white and ink even for a visitor who saved the old dark theme
export default async () => {
  const p = await mk({ theme: 'dark' });
  for (const path of ['/', '/writing/the-sheet/', '/ko/about/']) {
    await p.goto(B + path, { waitUntil: 'networkidle0' });
    const t = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, bar: [...document.querySelectorAll('meta[name=theme-color]')].map((m) => m.content), moonBtn: !!document.querySelector('#moon') }));
    ok(`paper ${path}: white with ink, browser bar white, no theme switch`, t.t === 'light' && t.bg === 'rgb(255, 255, 255)' && t.bar.every((c) => c === '#ffffff') && !t.moonBtn, JSON.stringify(t));
  }
  await p.close();
};
