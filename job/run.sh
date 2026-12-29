export PATH=$(ls -d /opt/hostedtoolcache/node/24.*/x64/bin | tail -1):$PATH # the deploy's Node major
# builds two branches (A, B in job.env; B can be site.tgz = the working tree without public/) and compares every page pixel by pixel
. ./job.env; mkdir -p out/diff t
(sudo timeout 60 apt-get install --no-install-recommends -y fonts-noto-cjk >out/apt.txt 2>&1; echo "apt=$?" >> out/summary.txt) &
(cd t && npm init -y >/dev/null && npm pkg set overrides.netmask=2.0.2 && timeout 120 npm install --no-audit --no-fund puppeteer-core@26 pixelmatch@5 pngjs >/dev/null 2>&1) &
R=https://github.com/spark33/spark33.github.io; H=$(printf testkey | sha256sum | cut -d' ' -f1)
git clone -q --depth 1 -b "$A" $R a
if [ -n "$CONTROL" ]; then cp -r a b; elif [ -f site.tgz ]; then tar xzf site.tgz; mv site b; cp -r a/public b/public; else git clone -q --depth 1 -b "$B" $R b; fi
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" a/src/data/site.ts b/src/data/site.ts
for x in a b; do (cd $x && timeout 200 npm ci --no-audit --no-fund >../out/npm-$x.txt 2>&1; echo "npm $x=$?" >> ../out/summary.txt) & done; wait
(cd a && npx astro build >../out/build-a.txt 2>&1; echo "build a=$?" >> ../out/summary.txt) & (cd b && npx astro build >../out/build-b.txt 2>&1; echo "build b=$?" >> ../out/summary.txt) & wait
(cd b && node tests/tokens.mjs > ../out/tokens.txt 2>&1; echo "tokens=$?" >> ../out/summary.txt)
(cd a/dist && python3 -m http.server 4001 >/dev/null 2>&1 &); (cd b/dist && python3 -m http.server 4002 >/dev/null 2>&1 &); sleep 1
ls -la a/dist/_astro b/dist/_astro > out/sizes.txt; for x in a b; do for f in $x/dist/_astro/*; do echo "$f $(gzip -9c $f | wc -c)"; done; wc -c $x/dist/index.html $x/dist/writing/sola/index.html; done >> out/sizes.txt
cp cmp.mjs t/; cd t && H=$H timeout 200 node cmp.mjs > ../out/cmp.txt 2>&1; echo "cmp=$?" >> ../out/summary.txt
