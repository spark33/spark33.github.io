set -x
mkdir -p out/shots; B=$(cat branch.txt)
git clone -q --depth 1 -b $B https://github.com/spark33/spark33.github.io.git site; git -C site rev-parse HEAD > out/summary.txt
timeout 150 sudo apt-get install -y fonts-liberation fonts-noto-cjk >out/apt.txt 2>&1
H=$(printf testkey | sha256sum | cut -d' ' -f1)
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" site/src/data/site.ts
cd site && timeout 300 npm install --no-audit --no-fund >../out/npm.txt 2>&1 && npx astro build >../out/build.txt 2>&1; echo "build=$?" >> ../out/summary.txt
cd ..; (cd site/dist && python3 -m http.server 4321 >/dev/null 2>&1 &)
npm init -y >/dev/null; npm pkg set overrides.netmask=2.0.2; timeout 200 npm install --no-audit --no-fund puppeteer-core@23 lighthouse@12 >/dev/null 2>&1
H=$H timeout 900 node shoot.mjs > out/shoot.txt 2>&1
for u in / /writing/redesign-skill/ /work/baze/ /ko/; do n=$(echo $u|tr / _); done
