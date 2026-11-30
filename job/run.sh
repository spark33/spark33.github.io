# Offload job: copy the repo to <job>/site, copy this to <job>/run.sh, then `uv run python scripts/offload.py <job>` from the bot repo.
set -x
mkdir -p out/shots
TESTHASH=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$TESTHASH'/" site/src/data/site.ts
cd site && npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt
(node tests/tokens.mjs > ../out/tokens.txt 2>&1; echo "tokens=$?" >> ../out/summary.txt) # already in site/
(npm i -D --no-audit --no-fund @astrojs/check typescript >/dev/null 2>&1 && npx astro check >../out/check.txt 2>&1) || true
cd ..
(cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
mkdir -p t && cd t && npm init -y >/dev/null && npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1
cp ../site/tests/e2e.mjs test.mjs && H="$TESTHASH" node test.mjs > ../out/test.txt 2>&1; echo "test=$?" >> ../out/summary.txt; 
cat > shots.mjs <<'JS'
import puppeteer from 'puppeteer-core';
const H = process.env.H, b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
for (const [n, path] of [['real-the-sheet', '/writing/the-sheet/'], ['lab-bc-the-sheet', '/lab/writing-layout/bc/the-sheet/']]) {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  await p.evaluateOnNewDocument((H) => { localStorage.setItem('sp-preview', H); sessionStorage.setItem('sp-intro', '1'); }, H);
  await p.goto('http://localhost:4321' + path, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelectorAll('.post .prose h2')[1].scrollIntoView({ behavior: 'instant' })); await new Promise((r) => setTimeout(r, 1200));
  await p.screenshot({ path: `../out/shots/${n}.png` }); await p.close();
}
await b.close();
JS
H="$TESTHASH" node shots.mjs > ../out/shots.txt 2>&1
