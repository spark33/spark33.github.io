#!/usr/bin/env bash
# The browser tests: build the site with a throwaway preview key, print the resume PDFs as the deploy does, then run
# tests/e2e.mjs against the build. Needs `npm ci`, python3, and Ubuntu with Google Chrome (any GitHub runner has both).
#   npm run test:e2e                      all groups, about 35 minutes
#   PART=layout,nav npm run test:e2e      only these groups
# Output goes to test-results/ (or $OUT): each step's log, summary.txt and the screenshots. Exits 1 if any step fails.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export OUT=${OUT:-$PWD/test-results}
mkdir -p "$OUT/shots"

# the stand-in fonts the slow-font checks need, and pdftotext for the print checks
fonts() { fc-list | grep -q LiberationSans-Bold && fc-list | grep -q NotoSansCJK-Bold; }
if [ -n "${CI:-}" ]; then sudo timeout 150 apt-get install -y fonts-liberation fonts-noto-cjk poppler-utils > "$OUT/apt.txt" 2>&1; fi
fonts || { echo "fonts=missing" | tee -a "$OUT/summary.txt"; exit 1; }

failed=0
step() { # step <name> <command>...: log to <name>.txt, note the exit code, and show the end of the log if it failed
  local name=$1 code; shift
  "$@" > "$OUT/$name.txt" 2>&1; code=$?
  echo "$name=$code" | tee -a "$OUT/summary.txt"
  [ $code = 0 ] || { failed=1; tail -40 "$OUT/$name.txt"; }
  return $code
}

# the tests know this key; the real one's hash goes back into the source on the way out
SITE=src/data/site.ts KEEP=$(mktemp)
cp "$SITE" "$KEEP"
H=$(printf testkey | sha256sum | cut -d' ' -f1); export H
sed -i "s/PREVIEW_HASH = '[0-9a-f]*'/PREVIEW_HASH = '$H'/" "$SITE"
step build npm run build; built=$?
cp "$KEEP" "$SITE"; rm "$KEEP"
[ $built = 0 ] || exit 1

step resume-pdf bash scripts/resume-pdf.sh
python3 -m http.server 4321 --directory dist > /dev/null 2>&1 & server=$!
trap 'kill $server' EXIT
step test node tests/e2e.mjs
grep '^FAIL' "$OUT/test.txt"; tail -1 "$OUT/test.txt"
exit $failed
