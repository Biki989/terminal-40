"""Switch data-layer image references from raw URLs to manifest ids.

`<Picture id>` resolves responsive AVIF/WebP sets through `src/data/images.ts`,
so outlet and event records must carry ids such as `outlets/nandos-space` or
`events/live-music` rather than hard-coded `/images/...webp` paths.

Usage: python3 scripts/fix-image-ids.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def patch(rel: str, old: str, new: str) -> None:
    path = ROOT / rel
    text = path.read_text(encoding="utf-8")
    assert old in text, f"pattern not found in {rel}"
    path.write_text(text.replace(old, new), encoding="utf-8")
    print(f"patched {rel}")


patch(
    "src/data/restaurants/global-qsr.ts",
    """export const img = (slug: string) => ({
  dish: `/images/outlets/${slug}-dish.webp`,
  space: `/images/outlets/${slug}-space.webp`,
});""",
    """/** Image manifest ids (see src/data/images.ts) for an outlet's signature dish and its space. */
export const img = (slug: string) => ({
  dish: `outlets/${slug}-dish`,
  space: `outlets/${slug}-space`,
});""",
)

patch(
    "src/data/events.ts",
    """const img = (slug: string) => `/images/events/${slug}.webp`;""",
    """const img = (slug: string) => `events/${slug}`; // image manifest id""",
)

patch(
    "src/components/terminal/ExplorerPanel.tsx",
    """  const imageId = restaurant ? `outlets/${restaurant.images.space}` : listing?.image;""",
    """  const imageId = restaurant ? restaurant.images.space : listing?.image;""",
)
