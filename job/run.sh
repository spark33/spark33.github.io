PART=lab,resume; export PART; timeout 90 git clone -q --depth 1 -b lab/20261225-play-button https://github.com/spark33/spark33.github.io.git site
# Offload job: copy the repo to <job>/site, copy this to <job>/run.sh, then `uv run python scripts/offload.py <job>` from the bot repo.
# PART=a / PART=b runs half the e2e suite each (the full suite takes ~35 minutes); see tests/e2e.mjs.
set -x
mkdir -p out/shots
# the stand-in fonts the slow-font checks need
sudo timeout 150 apt-get install -y fonts-liberation fonts-noto-cjk >out/apt.txt 2>&1; fc-list | grep -q LiberationSans-Bold && fc-list | grep -q NotoSansCJK-Bold || { echo "fonts=missing" >> out/summary.txt; exit 1; }
TESTHASH=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$TESTHASH'/" site/src/data/site.ts
cd site && npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt
(bash scripts/resume-pdf.sh > ../out/resume-pdf.txt 2>&1; echo "resumepdf=$?" >> ../out/summary.txt) # the resume PDFs, as the deploy prints them
(node tests/tokens.mjs > ../out/tokens.txt 2>&1; echo "tokens=$?" >> ../out/summary.txt) # already in site/
(npm i -D --no-audit --no-fund @astrojs/check typescript >/dev/null 2>&1 && npx astro check >../out/check.txt 2>&1) || true
cd ..
(cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
mkdir -p t && cd t && npm init -y >/dev/null && npm pkg set overrides.netmask=2.0.2 && npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1
cp ../site/tests/e2e.mjs test.mjs && PART="${PART:-all}" H="$TESTHASH" node test.mjs > ../out/test.txt 2>&1; echo "test=$?" >> ../out/summary.txt; 
echo PART=lab,resume; cat out/summary.txt; rm -rf out/shots
