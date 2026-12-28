"""Cut the site's Traditional Chinese web fonts (Noto Sans TC, Noto Serif TC; SIL OFL 1.1).

Usage: python scripts/subset_cjk_fonts.py NotoSansTC[wght].ttf [NotoSerifTC[wght].ttf]
Without the serif source, the serif files and their rules stay as they are.
Needs fonttools and brotli, and a finished build in dist/ (its text decides the cut).

  core    characters of the summary pages, team names and navigation
  arena   further characters used anywhere else on the site
  common  the 5401 everyday characters of Big5 level 1, fetched only when new wording
          needs a character that the other two files do not hold
"""
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = Path(__file__).resolve().parent.parent
out = root / "src/assets/fonts"
cjk = re.compile(r"[\u2e80-\u303f\u3105-\u312f\u3400-\u9fff\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef]")


def used(*patterns):
    found = set()
    for pattern in patterns:
        for page in (root / "dist").glob(pattern):
            found |= set(cjk.findall(page.read_text("utf-8")))
    return found


# Words that scripts write into the Chinese pages after loading
scripted = "".join((root / "src" / f).read_text("utf-8") for f in ("lib/ui-text.ts", "data/scienceZh.ts", "components/PublicationFilters.astro"))
core = set(cjk.findall(scripted)) | used("zh/**/index.html", "research-summary/index.html", "team/index.html", "index.html") | set("，。、；：？！「」『』（）《》〈〉・…—　")
arena = used("**/index.html") - core
common = set()
for high in range(0xA4, 0xC7):
    for low in [*range(0x40, 0x7F), *range(0xA1, 0xFF)]:
        try:
            common.add(bytes([high, low]).decode("big5"))
        except UnicodeDecodeError:
            pass
common = {c for c in common if "\u4e00" <= c <= "\u9fff"}


def cut(source, name, chars, weights):
    font = TTFont(source)
    options = subset.Options(layout_features=["*"], flavor="woff2", notdef_outline=True, name_IDs=["*"])
    worker = subset.Subsetter(options)
    worker.populate(unicodes=[ord(c) for c in chars])
    worker.subset(font)
    instancer.instantiateVariableFont(font, {"wght": weights}, inplace=True)
    font.flavor = "woff2"
    path = out / f"{name}.woff2"
    font.save(path)
    print(path.name, len(chars), "characters", path.stat().st_size // 1024, "KB")


def ranges(chars):
    runs = []
    for code in sorted(map(ord, chars)):
        if runs and code == runs[-1][1] + 1:
            runs[-1][1] = code
        else:
            runs.append([code, code])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)


sans, serif = (sys.argv[1:3] + [None])[:2]
cut(sans, "noto-sans-tc-core", core, (400, 700))
cut(sans, "noto-sans-tc-arena", arena, (400, 700))
cut(sans, "noto-sans-tc-common", common, 450)
if serif:
    cut(serif, "noto-serif-tc-core", core, (400, 700))
    cut(serif, "noto-serif-tc-arena", arena, (400, 700))

# Later rules win where ranges overlap, so the large file is only a last resort.
rule = '@font-face{{font-family:"{family}";src:url("../assets/fonts/{file}.woff2") format("woff2");font-weight:400 700;font-display:block;unicode-range:{range}}}\n'
css = "/* Written by scripts/subset_cjk_fonts.py. Do not edit by hand. */\n"
css += rule.format(family="Noto Sans TC Web", file="noto-sans-tc-common", range="U+4E00-9FFF")
for family, slug in (("Noto Sans TC Web", "sans"), ("Noto Serif TC Web", "serif")):
    if slug == "serif" and not serif:
        old = (root / "src/styles/cjk.css").read_text("utf-8").splitlines(keepends=True)
        css += "".join(line for line in old if family in line)
        continue
    css += rule.format(family=family, file=f"noto-{slug}-tc-arena", range=ranges(arena))
    css += rule.format(family=family, file=f"noto-{slug}-tc-core", range=ranges(core))
(root / "src/styles/cjk.css").write_text(css, "utf-8")
print("cjk.css", len(css) // 1024, "KB")
