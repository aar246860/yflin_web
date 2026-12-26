"""Cuts the three typefaces of /aquifer-wars-codex/ down to the characters of the page and gives them names of their own.

    python scripts/aquifer_codex_fonts.py <GenYoMin2TW-B.otf> <GenYoMin2TW-H.otf> <NotoSansTC[wght].ttf> <Oxanium[wght].ttf>

Needs fontTools and brotli. All three families are under the SIL Open Font License 1.1 (public/media/aquifer-codex/fonts/OFL.txt).
Run it again after the wording of the page has changed; tests/aquifer-codex.test.mjs names every character that is missing.
"""
import glob, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'public', 'media', 'aquifer-codex', 'fonts')
SOURCES = ['src/data/aquiferCodex.generated.json', 'src/data/aquiferCodexNotes.ts', 'src/lib/codex-model.ts', 'src/lib/aquifer-codex-page.ts',
           'src/pages/aquifer-wars-codex/index.astro', 'src/components/codex/*.astro']
MING = "Copyright 2014-2019 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'. Modified by But Ko (GenYoMin2 TW), cut down for the AQUIFER WARS codex."


def characters():
    text = ''.join(open(f, encoding='utf-8').read() for p in SOURCES for f in sorted(glob.glob(os.path.join(ROOT, p))))
    return {c for c in text if ord(c) > 0x7e and c not in '﻿'}


def cut(source, chars, family, file, weight=400, axes=None, copyright=None):
    font = TTFont(source)
    o = subset.Options()
    o.layout_features, o.name_IDs, o.hinting, o.notdef_outline = ['kern', 'liga', 'tnum', 'lnum'], [0, 13, 14], False, True
    o.drop_tables += ['VORG', 'vhea', 'vmtx', 'BASE', 'MVAR', 'DSIG']
    s = subset.Subsetter(o)
    s.populate(text=''.join(map(chr, range(0x20, 0x7f))) + ''.join(sorted(chars)))
    missing = sorted(c for c in chars if ord(c) not in font.getBestCmap())
    s.subset(font)
    if axes:
        font = instancer.instantiateVariableFont(font, axes)
    # The licence keeps the names of the originals for the originals.
    name, plain = font['name'], family.replace(' ', '')
    name.names = [n for n in name.names if n.nameID in (0, 13, 14) and n.platformID == 3]
    if copyright:
        name.setName(copyright, 0, 3, 1, 0x409)
    for i, v in ((1, family), (2, 'Regular'), (3, f'{plain}-{weight};subset'), (4, family), (6, f'{plain}-{weight}')):
        name.setName(v, i, 3, 1, 0x409)
    if 'CFF ' in font:
        cff = font['CFF '].cff
        cff.fontNames = [f'{plain}-{weight}']
        top = cff.topDictIndex[0]
        top.FullName = top.FamilyName = family
        for k in ('Notice', 'Copyright'):
            if hasattr(top, k):
                setattr(top, k, copyright or '')
    font.flavor = 'woff2'
    path = os.path.join(OUT, file)
    font.save(path)
    print(f'{file}: {len(font.getGlyphOrder())} glyphs, {os.path.getsize(path) // 1024} KB, not in the source: {"".join(missing) or "none"}')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    bold, heavy, sans, digits = sys.argv[1:5]
    chars = characters()
    cut(bold, chars, 'Codex Ming', 'codex-ming.woff2', 700, copyright=MING)
    # The heaviest weight stands in the largest titles only.
    data = open(os.path.join(ROOT, 'src/data/aquiferCodex.generated.json'), encoding='utf-8').read()
    page = ''.join(open(f, encoding='utf-8').read() for p in SOURCES[4:] for f in sorted(glob.glob(os.path.join(ROOT, p))))
    titles = ''.join(re.findall(r'"(?:name|title)": "([^"]*)"', data)) + ''.join(re.findall(r'<h[12][^>]*>(.*?)</h[12]>', page, flags=re.S))
    cut(heavy, {c for c in titles if ord(c) > 0x7e}, 'Codex Ming', 'codex-ming-title.woff2', 900, copyright=MING)
    cut(sans, chars, 'Codex TC', 'codex-tc.woff2', axes={'wght': (400, 700)})
    # The showcase on the home page has a cut of its own.
    home = {c for c in open(os.path.join(ROOT, 'src/components/GameShowcase.astro'), encoding='utf-8').read() if '\u3000' <= c <= '\u9fff'}
    for weight in (500, 700):
        cut(sans, home, 'Showcase TC', f'../../aquifer-wars/fonts/showcase-tc-{weight}.woff2', weight, {'wght': weight})
    cut(digits, set('×'), 'Codex Digits', 'codex-digits.woff2')
