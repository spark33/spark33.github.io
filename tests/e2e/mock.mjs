import { B, sleep, ok, mk } from '../helpers.mjs';

// The Baze mock by hand + replay; the other specimens
export default async () => {
  const p = await mk();
  await p.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(7500);
  const y = await p.evaluate(() => scrollY);
  await p.click('.mock .mbtn'); await sleep(200);
  ok('mock: model menu opens by hand', await p.evaluate(() => !document.querySelector('.mmenu').hidden));
  await p.evaluate(() => document.querySelectorAll('.mmenu button')[2].click()); await sleep(200);
  const pick = await p.evaluate(() => ({ btn: document.querySelector('.mbtn').textContent, who: document.querySelector('.mock .who').textContent, open: !document.querySelector('.mmenu').hidden }));
  ok('mock: picking a model updates the button + reply and closes', pick.btn.startsWith(pick.who) && !pick.open, JSON.stringify(pick));
  await p.click('.mock .mbtn'); await sleep(200); await p.keyboard.press('Escape'); await sleep(200);
  ok('mock: Escape closes the model menu', await p.evaluate(() => document.querySelector('.mmenu').hidden));
  await p.click('.mock .mbtn'); await sleep(200); await p.mouse.click(5, 450); await sleep(200);
  ok('mock: clicking outside closes the model menu', await p.evaluate(() => document.querySelector('.mmenu').hidden));
  await p.click('.mock .replay'); await sleep(300); await p.click('.mock .replay'); await sleep(6500);
  ok('mock: double Replay ends cleanly on Baze', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze', await p.$eval('.mock .mname', (e) => JSON.stringify(e.textContent)));
  ok('mock: page did not scroll by itself', Math.abs((await p.evaluate(() => scrollY)) - y) < 5);
  // system specimen run
  await p.goto(B + '/writing/this-site/', { waitUntil: 'networkidle0' });
  await p.click('.system .run'); await sleep(600);
  ok('system: Run moves the dots', await p.evaluate(() => document.querySelector('.tracks').classList.contains('go')));
  // sparkle reset mid-typing
  await p.goto(B + '/writing/sparkle/', { waitUntil: 'networkidle0' });
  await p.click('.doors .txt'); await sleep(300); await p.click('.doors .sp-reset'); await sleep(2500);
  ok('sparkle: Reset mid-typing really resets', await p.evaluate(() => document.querySelector('.doors .out').textContent === '' && !document.querySelector('.doors .txt').disabled));
  await p.close();
};
