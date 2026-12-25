# BRANCH and pages come from job.env; shots of a built branch
set -x; . ./job.env; mkdir -p out/shots
(sudo timeout 150 apt-get install -y fonts-noto-cjk >out/apt.txt 2>&1 || true) &
(mkdir -p t && cd t && npm init -y >/dev/null && npm pkg set overrides.netmask=2.0.2 && timeout 120 npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1) &
git clone -q --depth 1 -b "$BRANCH" https://github.com/spark33/spark33.github.io site
H=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" site/src/data/site.ts
(cd site && timeout 200 npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt)
wait
(cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
sleep 1; cp shoot.mjs t/ ; cd t && H=$H timeout 400 node shoot.mjs > ../out/shoot.txt 2>&1; echo "shoot=$?" >> ../out/summary.txt
