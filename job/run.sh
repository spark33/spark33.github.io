set -x
mkdir -p out/shots
TESTHASH=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$TESTHASH'/" site/src/data/site.ts
cd site && npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt
cd ..; (cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
mkdir -p t && cd t && npm init -y >/dev/null && npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1
cp ../site/tests/e2e.mjs test.mjs && H="$TESTHASH" node test.mjs > ../out/test.txt 2>&1; echo "test=$?" >> ../out/summary.txt
cat > shot.mjs <<'JS'
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [w, h] of [[1440, 900], [1280, 800], [390, 844]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  await p.goto('http://localhost:4321/?preview=testkey&intro=0', { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 2500));
  await p.screenshot({ path: `../out/shots/home-${w}.png` });
  console.log(w, JSON.stringify(await p.evaluate(() => { const e = document.querySelector('.reel').getBoundingClientRect(), c = document.querySelector('.rc').getBoundingClientRect(), f = document.querySelector('.hero figcaption').getBoundingClientRect(); return { reel: [e.width, e.height].map(Math.round), card: Math.round(c.width), rows: [...document.querySelectorAll('.rrow')].filter((r) => getComputedStyle(r).display !== 'none').length, captionBottom: Math.round(f.bottom) }; })));
  await p.close();
}
await b.close();
JS
node shot.mjs > ../out/shot.txt 2>&1; echo "shot=$?" >> ../out/summary.txt
