"""Cut the resume's two static Host Grotesk fonts (2026-12-23). Run only to change them; the output is committed:

    uv run --with fonttools --with brotli python scripts/resume-fonts.py

Static, not the variable file the site uses, because Chrome embeds a variable font in a PDF as Type 3, which some ATS
parsers read badly. Source: Google Fonts' Host Grotesk (OFL; public/fonts/v2/OFL-HostGrotesk.txt), subset to Latin.
Host Grotesk has no ₩, so this adds one: its own W, narrowed, with two bars a little thinner than its euro's, so it isn't darker than the digits. The W comes from a
heavier weight, so after the narrowing its strokes match the font's.
"""
import io
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hostgrotesk/HostGrotesk%5Bwght%5D.ttf'
OUT = Path(__file__).resolve().parents[1] / 'public/fonts/v2'
LATIN = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2010, 0x2011, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D,
         0x2022, 0x2026, 0x20A9, 0x20AC, 0x2122, 0x2212]
WON = 0x20A9
NARROW = 0.78
SIDE = 18  # space each side of the bars
# weight: (weight the W is taken from, bar thickness)
CUTS = {400: (600, 46), 600: (800, 70)}

data = urllib.request.urlopen(SRC).read()
at = lambda w: instancer.instantiateVariableFont(TTFont(io.BytesIO(data)), {'wght': w}, updateFontNames=w in CUTS)


def add_won(font, heavy, bar):
    gs = heavy.getGlyphSet()
    w = gs[heavy.getBestCmap()[ord('W')]]
    rec, pen = DecomposingRecordingPen(gs), TTGlyphPen(None)
    w.draw(rec)
    for op, pts in rec.value:
        getattr(pen, op)(*[(round(x * NARROW) + SIDE, round(y)) for x, y in pts])
    width = round(w.width * NARROW) + 2 * SIDE
    for y in (250, 250 + bar + 86):  # both bars cross the W at mid height, like the yen's
        pen.moveTo((SIDE, y)); pen.lineTo((SIDE, y + bar)); pen.lineTo((width - SIDE, y + bar)); pen.lineTo((width - SIDE, y)); pen.closePath()
    glyph = pen.glyph()
    glyph.flags[0] |= 0x40  # the contours overlap on purpose
    font.setGlyphOrder([*font.getGlyphOrder(), 'won'])
    font['glyf']['won'] = glyph
    font['hmtx']['won'] = (width, SIDE)
    for t in font['cmap'].tables:
        if t.isUnicode():
            t.cmap[WON] = 'won'


for weight, (heavier, bar) in CUTS.items():
    font = at(weight)
    assert WON not in font.getBestCmap(), 'Host Grotesk has its own ₩ now: drop add_won'
    add_won(font, at(heavier), bar)
    opt = subset.Options(flavor='woff2', layout_features=['kern', 'liga', 'ccmp', 'locl', 'calt', 'case', 'mark', 'mkmk'], name_IDs=['*'], notdef_outline=True)
    sub = subset.Subsetter(opt)
    sub.populate(unicodes=LATIN)
    sub.subset(font)
    out = OUT / f'host-static-{weight}.woff2'
    subset.save_font(font, str(out), opt)
    print(out.name, out.stat().st_size, 'bytes', TTFont(out)['name'].getDebugName(6))
