export PATH=$(ls -d /opt/hostedtoolcache/node/24.*/x64/bin | tail -1):$PATH
# computed styles of every element (and its ::before/::after) on every page, main against a branch, in one engine. job.env: ENGINE, B
. ./job.env; mkdir -p out; R=https://github.com/spark33/spark33.github.io; H=$(printf testkey | sha256sum | cut -d' ' -f1)
sudo timeout 90 apt-get install --no-install-recommends -y fonts-noto-cjk fonts-liberation >/dev/null 2>&1
git clone -q --depth 1 $R a; git clone -q --depth 1 -b $B $R b
for x in a b; do (cd $x; sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" src/data/site.ts; npm ci --no-audit --no-fund; npm run build; echo "build $x=$?" >> ../out/summary.txt) > out/build-$x.txt 2>&1 & done; wait
(cd a/dist && python3 -m http.server 4001 >/dev/null 2>&1 &); (cd b/dist && python3 -m http.server 4002 >/dev/null 2>&1 &)
mkdir -p t; cp cs.mjs t/; cd t; npm init -y >/dev/null; npm i --no-audit --no-fund playwright@1 >/dev/null 2>&1
[ $ENGINE = chromium ] || for i in 1 2 3; do timeout 200 npx playwright install --with-deps $ENGINE >../out/pw.txt 2>&1 && break; done
H=$H ENGINE=$ENGINE timeout 900 node cs.mjs > ../out/cs.txt 2>&1; echo "cs=$?" >> ../out/summary.txt
