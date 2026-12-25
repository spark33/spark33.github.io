set -x
mkdir -p out/shots
R=https://github.com/spark33/spark33.github.io.git
git clone -q --depth 1 -b lab/20261225-mongodb-shown $R after & git clone -q --depth 1 -b main $R before & wait
git -C after rev-parse HEAD > out/summary.txt; git -C before rev-parse HEAD >> out/summary.txt
export H=$(printf testkey | sha256sum | cut -d' ' -f1)
for d in after before; do (sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" $d/src/data/site.ts; cd $d && timeout 300 npm install --no-audit --no-fund >../npm-$d.txt 2>&1 && npx astro build >../build-$d.txt 2>&1; echo "$d build=$?" >> ../out/summary.txt) & done
(npm init -y; timeout 300 npm install --no-audit --no-fund playwright sharp && timeout 400 npx playwright install --with-deps webkit firefox) >pw.txt 2>&1 &
wait
(cd after/dist && python3 -m http.server 4321 >/dev/null 2>&1 &); (cd before/dist && python3 -m http.server 4322 >/dev/null 2>&1 &); sleep 1
timeout 400 node shoot.mjs > out/shoot.txt 2>&1
mkdir keep; mv out/shots/*.jpg out/shots/compare.png keep/; rm -r out/shots; mv keep out/shots
