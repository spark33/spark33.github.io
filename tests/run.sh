#!/usr/bin/env bash
# The browser tests: build the site with a throwaway preview key, print the resume PDFs as the deploy does, then run
# tests/e2e.mjs against the build. Needs `npm ci`, and Ubuntu with Google Chrome, python3 and the packages below.
#   npm run test:e2e                      all groups, about 35 minutes
#   PART=layout,nav npm run test:e2e      only these groups (the files in tests/e2e/)
# Output goes to test-results/ (or $OUT): each step's log, summary.txt and the screenshots. Exits 1 if any step fails.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export OUT=${OUT:-$PWD/test-results}
mkdir -p "$OUT/shots"; : > "$OUT/summary.txt"; : > "$OUT/apt.txt"

# stand-in fonts for the slow-font checks, and pdftotext for the print checks
PACKAGES="fonts-liberation fonts-noto-cjk poppler-utils"
if [ -n "${CI:-}" ]; then # the 60 MB of Korean fonts sometimes stall on the mirror; a new try picks up where the last one stopped
  for _ in 1 2 3; do sudo timeout -k 5 80 apt-get install -y $PACKAGES >> "$OUT/apt.txt" 2>&1 && break; done
fi
have() { grep "$1" <<< "$INSTALLED" > /dev/null; }
INSTALLED=$(fc-list)
if ! have LiberationSans-Bold || ! have NotoSansCJK-Bold || ! command -v pdftotext > /dev/null; then
  echo "fonts=missing" >> "$OUT/summary.txt"
  echo "Missing packages. Run: sudo apt-get install $PACKAGES"; exit 1
fi

failed=0
step() { # step <name> <command>...: log to <name>.txt, note the exit code, and show the end of the log if it failed
  local name=$1 code; shift
  "$@" > "$OUT/$name.txt" 2>&1; code=$?
  echo "$name=$code" | tee -a "$OUT/summary.txt"
  [ $code = 0 ] || { failed=1; tail -40 "$OUT/$name.txt"; }
  return $code
}

# The tests know this key. The real one's hash goes back into the source after the build, or when the run is stopped.
SITE=src/data/site.ts REAL='' SERVER=''
restore() { [ -z "$REAL" ] || { cp "$REAL" "$SITE"; rm "$REAL"; REAL=''; }; }
trap 'restore; [ -z "$SERVER" ] || kill $SERVER' EXIT
trap 'exit 130' INT TERM
REAL=$(mktemp); cp "$SITE" "$REAL"
H=$(printf testkey | sha256sum | cut -d' ' -f1); export H
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" "$SITE"
step build npm run build || exit 1
restore

step resume-pdf bash scripts/resume-pdf.sh
export PORT=4390 # not the dev server's 4321, which may be running
up() { curl -s -o /dev/null "http://localhost:$PORT/"; }
if up; then echo "Port $PORT is in use, so the tests would read another site"; exit 1; fi
python3 -m http.server $PORT --directory dist > "$OUT/server.txt" 2>&1 & SERVER=$!
until up; do
  kill -0 $SERVER 2> /dev/null || { cat "$OUT/server.txt"; SERVER=''; exit 1; }
  sleep .2
done
step test node tests/e2e.mjs
grep '^FAIL' "$OUT/test.txt"; tail -1 "$OUT/test.txt"
exit $failed
