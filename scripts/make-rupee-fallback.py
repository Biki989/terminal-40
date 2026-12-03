"""Build the one-glyph rupee-sign fallback.

The bundled Archivo / Inter / JetBrains Mono files are Latin subsets without
U+20B9. Menus quote prices in rupees, so carve the rupee sign out of Carlito
(a humanist sans close to Inter in weight and proportions) and register it as
a unicode-range fallback at the end of every font stack.

Usage: python3 scripts/make-rupee-fallback.py
"""
from pathlib import Path

from fontTools import subset

SOURCE = Path("/usr/share/fonts/truetype/english/Carlito-Regular.ttf")
TARGET = Path(__file__).resolve().parent.parent / "src" / "fonts" / "Rupee.woff2"


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"source font missing: {SOURCE}")
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = []
    options.name_IDs = ["*"]
    options.notdef_outline = True
    font = subset.load_font(str(SOURCE), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=[0x20B9])
    subsetter.subset(font)
    subset.save_font(font, str(TARGET), options)
    print(f"wrote {TARGET} ({TARGET.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
