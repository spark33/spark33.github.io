set -x
mkdir -p out/shots; : > out/summary.txt
PART=$(cat part.txt)
git clone -q --depth 1 -b lab/20261226-spotify-screens https://github.com/spark33/spark33.github.io.git site && git -C site rev-parse HEAD >> out/summary.txt
timeout 150 sudo apt-get install -y fonts-liberation fonts-noto-cjk >out/apt.txt 2>&1; fc-list | grep -q NotoSansCJK-Bold || echo fonts=missing >> out/summary.txt
H=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" site/src/data/site.ts
cd site && timeout 300 npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt
node tests/tokens.mjs > ../out/tokens.txt 2>&1; echo "tokens=$?" >> ../out/summary.txt
case "$PART" in *resume*) bash scripts/resume-pdf.sh > ../out/resume-pdf.txt 2>&1; echo "resumepdf=$?" >> ../out/summary.txt;; esac
cd ..; (cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
mkdir -p t && cd t && npm init -y >/dev/null && npm pkg set overrides.netmask=2.0.2 && timeout 200 npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1
cp ../site/tests/e2e.mjs test.mjs && PART="$PART" H="$H" timeout 1200 node test.mjs > ../out/test.txt 2>&1; echo "test=$?" >> ../out/summary.txt
rm -r ../out/shots
