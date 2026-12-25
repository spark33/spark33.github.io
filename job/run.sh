set -x
mkdir -p out/shots
git clone -q --depth 1 -b main https://github.com/spark33/spark33.github.io.git site; git -C site rev-parse HEAD > out/summary.txt
timeout 150 sudo apt-get install -y fonts-liberation fonts-noto-cjk >out/apt.txt 2>&1
H=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" site/src/data/site.ts
(cd site && timeout 300 npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt)
(cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
npm init -y >/dev/null; timeout 200 npm install --no-audit --no-fund playwright >/dev/null 2>&1
timeout 280 npx playwright install --with-deps chromium firefox webkit > out/pw.txt 2>&1; echo "pw=$?" >> out/summary.txt
H=$H timeout 420 node shoot.mjs > out/shoot.txt 2>&1; echo "shoot=$?" >> out/summary.txt
