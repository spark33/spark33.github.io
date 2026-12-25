mkdir -p out/shots; npm init -y >/dev/null; npm pkg set overrides.netmask=2.0.2; timeout 100 npm install --no-audit --no-fund puppeteer-core@23 >/dev/null 2>&1
timeout 100 node cap.mjs > out/cap.txt 2>&1; echo ok > out/summary.txt
