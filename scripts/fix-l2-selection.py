"""Upper-level selection: lift the roof instead of standing inside the walkway.

Selecting a Level 02 unit in "all levels" mode used to put the camera on the
mezzanine walkway at eye level, which is only 16 m deep: the camera ended up
inside the units opposite. Now the roof lifts (as in the exploded view) and
the unit is framed from above the front, like every other unit.

Usage: python3 scripts/fix-l2-selection.py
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
    "src/components/terminal/framing.ts",
    """  const { cx, cz, nx, nz, width } = storefrontOf(zone);
  const lateral = zone.side === "north" || zone.side === "south" ? -width * 0.35 : 0;
  if (zone.floor === 2 && mode === "all") {
    // Under the roof the upper level can only be seen from the mezzanine itself: stand on the walkway.
    const d = Math.max(17, width * 1.8);
    return {
      position: new Vector3(cx + nx * d + lateral * 1.1, base + 2.3, cz + nz * d),
      target: new Vector3(cx, base + 2, cz),
      fitWidth: width + 9,
    };
  }
  const distance = Math.max(16, width * 1.6);
""",
    """  const { cx, cz, nx, nz, width } = storefrontOf(zone);
  const lateral = zone.side === "north" || zone.side === "south" ? -width * 0.35 : 0;
  // An upper-level unit in "all levels" mode lifts the roof (see LevelAnimation) and is framed like any other.
  const distance = Math.max(16, width * 1.6);
""",
)

patch(
    "src/components/terminal/Model.tsx",
    """function LevelAnimation({ level2Ref, roofRef }: { level2Ref: React.RefObject<THREE.Group | null>; roofRef: React.RefObject<THREE.Group | null> }) {
  const floor = useTerminal((s) => s.floor);
  const invalidate = useThree((s) => s.invalidate);
""",
    """function LevelAnimation({ level2Ref, roofRef }: { level2Ref: React.RefObject<THREE.Group | null>; roofRef: React.RefObject<THREE.Group | null> }) {
  const floor = useTerminal((s) => s.floor);
  const selected = useTerminal((s) => s.selected);
  const invalidate = useThree((s) => s.invalidate);
  // Looking at an upper-level unit from above needs the roof out of the way.
  const roofLifted = floor === "exploded" || (floor === "all" && selectedZoneFloor(selected) === 2);
""",
)

patch(
    "src/components/terminal/Model.tsx",
    """    const levelMoving = settle(l2, floor === "exploded" ? explode.level2 : 0, k);
    const roofMoving = settle(roof, floor === "exploded" ? explode.roof : 0, k);
""",
    """    const levelMoving = settle(l2, floor === "exploded" ? explode.level2 : 0, k);
    const roofMoving = settle(roof, roofLifted ? explode.roof : 0, k);
""",
)

patch(
    "src/components/terminal/Model.tsx",
    """function LevelAnimation({ level2Ref, roofRef }""",
    """/** Floor (1 | 2) of the selected unit, or 0 when nothing is selected. */
function selectedZoneFloor(code: string | null): 0 | 1 | 2 {
  if (!code) return 0;
  return ZONES.find((z) => z.code === code)?.floor ?? 0;
}

function LevelAnimation({ level2Ref, roofRef }""",
)
