set -x
mkdir -p out
sudo timeout 150 apt-get install -y fonts-liberation fonts-noto-cjk >/dev/null 2>&1
H=$(printf testkey | sha256sum | cut -d' ' -f1)
i=0
for ref in $(cat refs.txt); do i=$((i+1))
 git clone -q --depth 1 -b $ref https://github.com/spark33/spark33.github.io.git s$i
 [ -f patch-$i.diff ] && (cd s$i && git apply ../patch-$i.diff && echo applied)
 sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" s$i/src/data/site.ts
 (cd s$i && timeout 300 npm install --no-audit --no-fund >/dev/null 2>&1 && npx astro build >../out/build$i.txt 2>&1; echo build $?)
 (cd s$i/dist && python3 -m http.server 432$i >/dev/null 2>&1 &)
done
mkdir -p t && cd t && npm init -y >/dev/null && npm pkg set overrides.netmask=2.0.2 && timeout 200 npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1
cp ../shot.mjs . && H=$H timeout 900 node shot.mjs
