#!/usr/bin/env bash
# Print the resume PDFs from the built pages (2026-12-15). Run from the repo root after `astro build`; the deploy
# workflow does this before uploading dist/, and tests/run.sh does it too. Needs Google Chrome (on ubuntu-latest) and
# python3. Chrome prints each page with its print stylesheet (src/styles/resume.css: one US Letter page, light theme,
# no button), then a check fails the build unless each PDF is exactly one page, embeds Newsreader as a real font (the
# web font loaded, and not as Type 3) and has its text extractable (an ATS has to read it).
set -euo pipefail
DIST=${DIST:-dist}
PORT=${PORT:-4399}
CHROME=${CHROME:-$(command -v google-chrome || command -v google-chrome-stable || command -v chromium || echo /usr/bin/google-chrome)}
# page → PDF (keep in step with VERSIONS in src/data/resume.ts)
JOBS=("/resume/|resume/sean-park-resume.pdf|Frontend lead for AI products" "/resume/pm/|resume/pm/sean-park-resume-pm.pdf|Product and frontend lead for a multi-LLM")

python3 -m http.server "$PORT" --directory "$DIST" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
for i in $(seq 1 50); do python3 -c "import urllib.request;urllib.request.urlopen('http://localhost:$PORT/resume/')" 2>/dev/null && break; sleep 0.2; done

for job in "${JOBS[@]}"; do
  IFS='|' read -r page pdf _ <<<"$job"
  mkdir -p "$(dirname "$DIST/$pdf")"
  # a fresh profile each time, so no stored theme; virtual time lets the web font arrive before printing
  prof=$(mktemp -d)
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir="$prof" \
    --no-pdf-header-footer --virtual-time-budget=15000 --run-all-compositor-stages-before-draw \
    --print-to-pdf="$DIST/$pdf" "http://localhost:$PORT$page" 2>/dev/null
  rm -rf "$prof"
  echo "printed $page -> $DIST/$pdf ($(wc -c <"$DIST/$pdf") bytes)"
done

# the check: pypdf in a throwaway venv (the runner's system Python won't take pip installs)
VENV=${VENV:-/tmp/resume-pdf-venv}
[ -x "$VENV/bin/python" ] || { python3 -m venv "$VENV" && "$VENV/bin/pip" install --quiet pypdf; }
CHECKS=$(printf '%s\n' "${JOBS[@]}") DIST="$DIST" "$VENV/bin/python" - <<'PY'
import os, sys
from pypdf import PdfReader
fails = 0
for line in os.environ['CHECKS'].splitlines():
    page, pdf, phrase = line.split('|')
    r = PdfReader(os.path.join(os.environ['DIST'], pdf))
    text = ' '.join((p.extract_text() or '') for p in r.pages)
    flat = ' '.join(text.split())
    fonts = set()
    for p in r.pages:
        for f in (p.get('/Resources') or {}).get('/Font', {}).values():
            f = f.get_object(); fonts.add(f"{f.get('/Subtype')} {f.get('/BaseFont', '')}")
    mb = r.pages[0].mediabox
    checks = {
        'one page': len(r.pages) == 1,
        'US Letter': (round(float(mb.width)), round(float(mb.height))) == (612, 792),
        'text extractable': all(s in flat for s in ['Sean Park', 'Experience', 'Education', 'Skills', 'Mindlogic', 'Carnegie Mellon University', 'seanpark1107@gmail.com', phrase]),
        'no screen chrome': 'Download PDF' not in flat,
        'Newsreader embedded as real fonts (no Type 3)': any('Newsreader' in f for f in fonts) and not any(f.startswith('/Type3') for f in fonts),
    }
    for name, good in checks.items():
        print(('PASS ' if good else 'FAIL ') + f'resume pdf {pdf}: {name}' + ('' if good else f'  pages={len(r.pages)} size={mb.width}x{mb.height} fonts={sorted(fonts)} text={flat[:160]!r}'))
        fails += not good
sys.exit(1 if fails else 0)
PY
