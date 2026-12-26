"""Cut the Korean pages' Hangul font (2026-12-26). Run it after adding Korean copy; the output is committed:

    uv run --with fonttools --with brotli python scripts/ko-font.py

Pretendard comes in 92 slices, and a Korean piece touches about 20 of them, so its text changed shape in waves while they
arrived. This is one file with only the characters the site uses, at the weights it uses. The slices stay behind it in
the font stack: a character that isn't in here yet still shows, and costs one slice (tests/e2e.mjs, "ko", says when to rerun).
Pretendard is OFL with a reserved name, so the cut has a name of its own. The hand (IM혜민체) isn't open to this: its licence
doesn't allow changes.
"""
import hashlib
import io
import re
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parents[1]
SRC = 'https://raw.githubusercontent.com/orioncactus/pretendard/v1.3.9/packages/pretendard/dist/public/variable/PretendardVariable.ttf'
OUT, CSS, NAME = ROOT / 'public/fonts/v2', ROOT / 'src/styles/v2-bridge.css', 'Site Hangul'
HANGUL = [(0x1100, 0x11FF), (0x3000, 0x303F), (0x3130, 0x318F), (0xAC00, 0xD7A3),  # with the Korean brackets and marks
          (0x2190, 0x22FF), (0x2460, 0x27BF)]  # and the arrows and signs Host Grotesk doesn't have

files = [*ROOT.glob('src/content/writing-ko/*.md'), *ROOT.glob('src/**/*.ts'), *ROOT.glob('src/**/*.astro')]
used = {ord(c) for f in files for c in f.read_text('utf-8')}
used = {c for c in used if any(a <= c <= b for a, b in HANGUL)}

font = TTFont(io.BytesIO(urllib.request.urlopen(SRC).read()))
used &= set(font.getBestCmap())
o = subset.Options()
o.flavor, o.layout_features, o.name_IDs, o.notdef_outline = 'woff2', ['kern', 'ccmp', 'locl'], ['*'], True
s = subset.Subsetter(o)
s.populate(unicodes=used)
s.subset(font)
instancer.instantiateVariableFont(font, {'wght': (400, 400, 700)}, inplace=True)
for n in font['name'].names:
    if 'retendard' in n.toUnicode() and n.nameID not in (0, 7, 13, 14):  # the copyright, trademark and licence lines stay
        font['name'].setName(n.toUnicode().replace('Pretendard Variable', NAME).replace('PretendardVariable', 'SiteHangul').replace('Pretendard', NAME), n.nameID, n.platformID, n.platEncID, n.langID)
font.flavor = 'woff2'
buf = io.BytesIO()
font.save(buf)
data = buf.getvalue()
for old in OUT.glob('hangul-*.woff2'):
    old.unlink()
file = OUT / f'hangul-{hashlib.sha256(data).hexdigest()[:6]}.woff2'
file.write_bytes(data)

runs, cs = [], sorted(used)
for c in cs:
    if runs and c == runs[-1][1] + 1:
        runs[-1][1] = c
    else:
        runs.append([c, c])
rng = ','.join(f'U+{a:X}' + (f'-{b:X}' if b > a else '') for a, b in runs)
face = f'@font-face{{font-family:"{NAME}";font-weight:400 700;font-display:swap;src:url(/fonts/v2/{file.name}) format("woff2");unicode-range:{rng}}}'
css, n = re.subn(r'@font-face\{font-family:"Site Hangul";[^}]*\}', lambda _: face, CSS.read_text('utf-8'))
assert n == 1
CSS.write_text(css, 'utf-8')
(ROOT / 'src/data/ko-font.json').write_text(f'{{ "file": "/fonts/v2/{file.name}" }}\n')
print(file.name, len(data) // 1024, 'KB', len(cs), 'characters')
