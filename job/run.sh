mkdir -p out; npm i --silent --no-audit --no-fund puppeteer-core >/dev/null 2>&1
timeout 100 env RUN=looks node test.js > out/result.txt 2>&1; echo "exit $?" >> out/result.txt
