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
  await p.click('.mock .mbtn'); await sleep(200);
  const mark = await p.evaluate(() => [...document.querySelectorAll('.mmenu button')].map((b) => [getComputedStyle(b).fontWeight, getComputedStyle(b, '::after').content !== 'none' && getComputedStyle(b, '::after').borderBottomWidth !== '0px'].join()));
  ok('mock: the picked model is bold and checked in the menu, the others neither', mark[2] === '600,true' && mark.filter((x) => x === '600,true').length === 1, mark.join(' ')); await p.keyboard.press('Escape'); await sleep(200);
  const pick = await p.evaluate(() => ({ btn: document.querySelector('.mbtn').textContent, who: document.querySelector('.mock .who').textContent, open: !document.querySelector('.mmenu').hidden }));
  ok('mock: picking a model updates the button + reply and closes', pick.btn.startsWith(pick.who) && !pick.open, JSON.stringify(pick));
  await p.click('.mock .mbtn'); await sleep(200); await p.keyboard.press('Escape'); await sleep(200);
  ok('mock: Escape closes the model menu', await p.evaluate(() => document.querySelector('.mmenu').hidden));
  await p.click('.mock .mbtn'); await sleep(200); await p.mouse.click(5, 450); await sleep(200);
  ok('mock: clicking outside closes the model menu', await p.evaluate(() => document.querySelector('.mmenu').hidden));
  await p.click('.mock .replay'); await sleep(300); await p.click('.mock .replay'); await sleep(6500);
  ok('mock: double Replay ends cleanly on Baze', (await p.$eval('.mock .mname', (e) => e.textContent)) === 'Baze', await p.$eval('.mock .mname', (e) => JSON.stringify(e.textContent)));
  ok('mock: page did not scroll by itself', Math.abs((await p.evaluate(() => scrollY)) - y) < 5);
  // the demo plays by itself, and stops the moment you use it: your pick stays, by mouse and by keyboard
  for (const how of ['mouse', 'keyboard']) {
    await p.goto(B + '/about/'); await p.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(1200); // it's still typing the old name
    const shape = () => p.$eval('.mbtn', (b) => getComputedStyle(b).borderRadius), pill = await shape();
    if (how === 'mouse') { await p.click('.mock .mbtn'); await p.click('.mmenu li:nth-child(4) button'); }
    else { await p.focus('.mock .mbtn'); await p.keyboard.press('Enter'); for (let i = 0; i < 3; i++) await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); }
    await sleep(6000); // the demo would have opened the menu and picked three models by now
    const u = await p.evaluate(() => ({ btn: document.querySelector('.mbtn').textContent, want: document.querySelector('.mmenu li:nth-child(4) button').textContent, name: document.querySelector('.mock .mname').textContent, shut: document.querySelector('.mmenu').hidden, focus: document.activeElement.className }));
    ok(`mock: using the menu by ${how} stops the demo, keeps your pick and the focus`, u.btn.startsWith(u.want) && u.name === 'Baze' && u.shut && /^mbtn\b/.test(u.focus), JSON.stringify(u));
    if (how === 'keyboard') ok('mock: the focused model button is still a pill', await p.evaluate(() => document.activeElement.matches(':focus-visible')) && (await shape()) === pill && parseFloat(pill) > 20, `${pill} ${await shape()}`);
  }
  // pressed while the demo has the menu open: it stays open, for you to pick from
  await p.goto(B + '/about/'); await p.goto(B + '/work/baze/', { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForFunction(() => !document.querySelector('.mmenu').hidden, { timeout: 9000 }); await p.click('.mock .mbtn'); const at = () => p.evaluate(() => [!document.querySelector('.mmenu').hidden, document.querySelector('.mbtn').getAttribute('aria-expanded'), document.querySelector('.mbtn').textContent]), took = await at(); await sleep(3600); // the demo would have closed it 2.75s after opening
  const kept = await at(); await p.keyboard.press('Escape');
  ok('mock: pressing the button while the demo shows the menu hands it over, open', kept[0] && kept[1] === 'true' && kept[2] === took[2] && await p.evaluate(() => document.querySelector('.mmenu').hidden), kept.join());
  // and so does tabbing into it, or pointing at a model
  for (const how of ['Tab', 'pointer']) {
    await p.goto(B + '/about/'); await p.goto(B + '/work/baze/', { waitUntil: 'networkidle0' }); await p.mouse.move(5, 5);
    await p.evaluate(() => { document.querySelector('.mock').scrollIntoView({ block: 'center', behavior: 'instant' }); document.querySelector('.mbtn').focus({ preventScroll: true }); });
    await p.waitForFunction(() => !document.querySelector('.mmenu').hidden, { timeout: 9000 });
    if (how === 'Tab') await p.keyboard.press('Tab'); else { const b = await (await p.$('.mmenu li:nth-child(3) button')).boundingBox(); await p.mouse.move(b.x + 20, b.y + 5); await p.mouse.move(b.x + 24, b.y + 8); }
    const took = await p.$eval('.mbtn', (b) => b.textContent); await sleep(3600);
    const s = await p.evaluate(() => ({ open: !document.querySelector('.mmenu').hidden, btn: document.querySelector('.mbtn').textContent, in: !!document.activeElement.closest('.mmenu') }));
    ok(`mock: ${how} in the demo's open menu stops the demo; the menu stays and nothing is picked for you`, s.open && s.btn === took && (how !== 'Tab' || s.in), JSON.stringify([took, s]));
  }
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
