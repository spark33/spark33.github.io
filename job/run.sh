export PATH=$(ls -d /opt/hostedtoolcache/node/24.*/x64/bin | tail -1):$PATH; mkdir -p out
git clone -q -b lab/20261229-ideas https://github.com/spark33/spark33.github.io site; export OUT=$PWD/out PART=styles,nav,paper,copy
cd site; git checkout -q d7cea6ec4b239aac98d403a3f94794bd2fb754ca; git rev-parse HEAD > ../out/sha.txt; npm ci --no-audit --no-fund >../out/npm.txt 2>&1; bash tests/run.sh; rm -rf ../out/shots; exit 0
