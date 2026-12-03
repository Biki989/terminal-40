"""Plan labels: truncate by the unit's real width and keep the plan clear of the toolbar.

Usage: python3 scripts/fix-plan-labels.py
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
    "src/components/terminal/TerminalMap2d.tsx",
    """      <text x={x + w / 2} y={y + (tall ? 4.4 : 3.6)} textAnchor="middle" fontSize={tall ? 2.5 : 2.2} fontWeight={700} fill={vacant && !selected ? "#c9341a" : fg} className="font-mono pointer-events-none">
        {zone.code}
      </text>
      {!compact && tall && (
        <>
          <text x={x + w / 2} y={y + 7.4} textAnchor="middle" fontSize={1.9} fontWeight={600} fill={vacant && !selected ? "#111111" : fg} className="font-sans pointer-events-none">
            {name.length > 17 ? `${name.slice(0, 16)}…` : name}
          </text>
          <text x={x + w / 2} y={y + 9.4} textAnchor="middle" fontSize={1.45} fontWeight={500} fill={vacant && !selected ? "#6e6e6a" : fg} opacity={0.8} className="font-mono pointer-events-none uppercase">
            {title.length > 24 ? `${title.slice(0, 23)}…` : title}
          </text>
        </>
      )}""",
    """      <text x={x + w / 2} y={y + (tall ? 4.5 : 3.6)} textAnchor="middle" fontSize={tall ? 2.6 : 2.2} fontWeight={700} fill={vacant && !selected ? "#c9341a" : fg} className="font-mono pointer-events-none">
        {zone.code}
      </text>
      {!compact && tall && nameMax >= 5 && (
        <>
          <text x={x + w / 2} y={y + 7.6} textAnchor="middle" fontSize={2.1} fontWeight={600} fill={vacant && !selected ? "#111111" : fg} className="font-sans pointer-events-none">
            {fit(name, nameMax)}
          </text>
          <text x={x + w / 2} y={y + 9.7} textAnchor="middle" fontSize={1.55} fontWeight={500} fill={vacant && !selected ? "#6e6e6a" : fg} opacity={0.8} className="font-mono pointer-events-none uppercase">
            {fit(title, titleMax)}
          </text>
        </>
      )}""",
)

patch(
    "src/components/terminal/TerminalMap2d.tsx",
    """  const h = zone.d;
  const tall = h > 7;
""",
    """  const h = zone.d;
  const tall = h > 7;
  // Text is set in plan units; budget ~1.24 units per sans glyph and ~0.95 per mono glyph.
  const nameMax = Math.floor((w - 1.4) / 1.24);
  const titleMax = Math.floor((w - 1.4) / 0.95);
  const fit = (text: string, max: number) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text);
""",
)

# Plan layer sits below the floating toolbar (and the availability notice when shown).
patch(
    "src/components/terminal/TerminalExplorer.tsx",
    """        <div className={cn("absolute inset-0 transition-opacity duration-[600ms]", showPlan ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!showPlan} inert={!showPlan}>
          <TerminalMap2d label="Terminal 40 floor plan" />
        </div>""",
    """        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-[600ms]",
            "pt-[calc(var(--spacing-header)+6.5rem)] lg:pt-[calc(var(--spacing-header)+5.5rem)]",
            webgl === false || saveData ? "pt-[calc(var(--spacing-header)+11.5rem)] lg:pt-[calc(var(--spacing-header)+10rem)]" : undefined,
            showPlan ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          aria-hidden={!showPlan}
          inert={!showPlan}
        >
          <TerminalMap2d label="Terminal 40 floor plan" />
        </div>""",
)
