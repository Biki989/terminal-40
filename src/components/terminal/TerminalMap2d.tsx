"use client";

/**
 * The terminal as a 2D architectural plan. Same data as the 3D model
 * (src/data/plan.ts), so units, facilities and routes can never disagree.
 * Serves as the "Plan" view and as the fallback when WebGL is unavailable.
 */
import { useMemo, type KeyboardEvent, type PointerEvent } from "react";
import { ACCESSIBLE_ROUTE, BUILDING, SEATING_BANDS, ZONES, levelBaseY, routeTo, type Zone } from "@/data/plan";
import { RESTAURANT_BY_SLUG } from "@/data/restaurants";
import { UNIT_BY_CODE } from "@/data/units";
import { cuisineName } from "@/data/cuisines";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { useTerminal, type FloorMode } from "./store";

const W = BUILDING.length;
const D = BUILDING.depth;
const MARGIN = { left: 22, right: 22, top: 10, bottom: 10 };
const GAP = 26;
const VIEW_W = W + MARGIN.left + MARGIN.right;
const VIEW_H = D + MARGIN.top + MARGIN.bottom;
const HATCH = "map-hatch";

/** Plan z (south → north) becomes SVG y with north at the top. */
const ty = (z: number) => D - z;

const FACILITY_LOOK: Record<string, { fill: string; label: string; fg: string }> = {
  restroom: { fill: "#dcd9d2", label: "WC", fg: "#111111" },
  family: { fill: "#d3d8de", label: "FAMILY", fg: "#111111" },
  concierge: { fill: "#111111", label: "INFO", fg: "#f4f3ef" },
  core: { fill: "#cfccc4", label: "ESC · LIFT", fg: "#111111" },
  exit: { fill: "#1f7a4d", label: "EXIT", fg: "#f4f3ef" },
  entrance: { fill: "#ff4b2b", label: "ENTRANCE", fg: "#111111" },
  bridge: { fill: "transparent", label: "BRIDGE", fg: "#6e6e6a" },
};

function unitLabel(zone: Zone): string {
  const restaurant = zone.slug ? RESTAURANT_BY_SLUG.get(zone.slug) : undefined;
  if (restaurant) return `${zone.code} · ${restaurant.name} · ${cuisineName(restaurant.cuisine)} · Level 0${zone.floor}`;
  const listing = zone.code ? UNIT_BY_CODE.get(zone.code) : undefined;
  return listing ? `${zone.code} · ${listing.name}, ${listing.area} square metres, available to let` : `${zone.code} · coming soon`;
}

function UnitShape({ zone, y0, compact }: { zone: Zone; y0: number; compact: boolean }) {
  const selected = useTerminal((s) => s.selected === zone.code);
  const hovered = useTerminal((s) => s.hovered === zone.code);
  const select = useTerminal((s) => s.select);
  const hover = useTerminal((s) => s.hover);
  const cuisine = useTerminal((s) => s.cuisine);
  const query = useTerminal((s) => s.query);

  const restaurant = zone.slug ? RESTAURANT_BY_SLUG.get(zone.slug) : undefined;
  const listing = !restaurant && zone.code ? UNIT_BY_CODE.get(zone.code) : undefined;
  const vacant = !restaurant;
  const q = query.trim().toLowerCase();
  const dimmed =
    (cuisine !== null && restaurant?.cuisine !== cuisine) ||
    (q.length > 1 && !(restaurant?.name.toLowerCase().includes(q) ?? false) && !(zone.code ?? "").toLowerCase().includes(q) && !(listing?.name.toLowerCase().includes(q) ?? false));

  const fill = selected ? "#ff4b2b" : hovered ? "#111111" : vacant ? "#f4f3ef" : "#111111";
  const fg = selected || vacant ? "#111111" : "#f4f3ef";
  const name = restaurant?.name ?? listing?.name.replace("The ", "") ?? zone.label ?? "";
  const title = restaurant ? cuisineName(restaurant.cuisine) : listing ? `${listing.area} m² · available` : "Coming soon";
  const x = zone.x;
  const y = y0 + ty(zone.z + zone.d);
  const w = zone.w;
  const h = zone.d;
  const tall = h > 7;
  // Text is set in plan units; budget ~1.24 units per sans glyph and ~0.95 per mono glyph.
  const nameMax = Math.floor((w - 1.4) / 1.24);
  const titleMax = Math.floor((w - 1.4) / 0.95);
  const fit = (text: string, max: number) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text);

  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      select(zone.code ?? null);
    }
  };
  const onEnter = (e: PointerEvent<SVGGElement>) => {
    if (e.pointerType === "mouse") hover(zone.code ?? null);
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={unitLabel(zone)}
      aria-pressed={selected}
      className="map-unit cursor-pointer outline-none"
      onClick={() => select(zone.code ?? null)}
      onKeyDown={onKey}
      onPointerEnter={onEnter}
      onPointerLeave={() => hover(null)}
      opacity={dimmed ? 0.22 : 1}
      style={{ transition: "opacity 240ms var(--ease-out-quint)" }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={fill}
        stroke={vacant && !selected ? "#ff4b2b" : selected ? "#111111" : "none"}
        strokeWidth={1.5}
        strokeDasharray={vacant && !selected ? "2 1.2" : undefined}
        vectorEffect="non-scaling-stroke"
        className={vacant && !selected ? "map-vacant" : undefined}
      />
      <text x={x + w / 2} y={y + (tall ? 4.5 : 3.6)} textAnchor="middle" fontSize={tall ? 2.6 : 2.2} fontWeight={700} fill={vacant && !selected ? "#c9341a" : fg} className="font-mono pointer-events-none">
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
      )}
    </g>
  );
}

function FacilityShape({ zone, y0 }: { zone: Zone; y0: number }) {
  const look = FACILITY_LOOK[zone.kind];
  if (!look) return null;
  const x = zone.x;
  const y = y0 + ty(zone.z + zone.d);
  const w = zone.w;
  const h = zone.d;
  if (zone.kind === "entrance") {
    const west = zone.side === "west";
    const ax = west ? x + w + 0.2 : x - 0.2;
    return (
      <g aria-label={zone.label} role="img">
        <rect x={x} y={y} width={w} height={h} fill={look.fill} />
        <polygon points={west ? `${ax + 3.4},${y + h / 2 - 1.6} ${ax + 3.4},${y + h / 2 + 1.6} ${ax},${y + h / 2}` : `${ax - 3.4},${y + h / 2 - 1.6} ${ax - 3.4},${y + h / 2 + 1.6} ${ax},${y + h / 2}`} fill={look.fill} />
        {/* The entrance label sits in the margin so it never runs over the units beside it. */}
        <text
          x={west ? x - 4.6 : x + w + 1.2}
          y={y + h / 2 + 0.6}
          textAnchor={west ? "end" : "start"}
          fontSize={1.7}
          fontWeight={700}
          fill="#c9341a"
          className="font-mono pointer-events-none uppercase"
        >
          {west ? "Main entrance" : "Metro walkway"}
        </text>
      </g>
    );
  }
  if (zone.kind === "exit") {
    return (
      <g aria-label={zone.label} role="img">
        <rect x={x} y={y} width={w} height={h} fill={look.fill} />
        <text x={x + w / 2} y={zone.side === "north" ? y - 1 : y + h + 3.4} textAnchor="middle" fontSize={1.6} fontWeight={700} fill={look.fill} className="font-mono pointer-events-none">
          EXIT
        </text>
      </g>
    );
  }
  const dashed = zone.kind === "bridge";
  return (
    <g aria-label={zone.label} role="img">
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={zone.kind === "core" ? `url(#${HATCH})` : look.fill}
        stroke={dashed ? "#6e6e6a" : "none"}
        strokeDasharray={dashed ? "2 1.2" : undefined}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
      <text x={x + w / 2} y={y + h / 2 + 0.8} textAnchor="middle" fontSize={zone.kind === "core" ? 1.9 : 2.1} fontWeight={700} fill={look.fg} className="font-mono pointer-events-none">
        {look.label}
      </text>
    </g>
  );
}

function RouteLines({ floor, y0 }: { floor: 1 | 2; y0: number }) {
  const selected = useTerminal((s) => s.selected);
  const showRoute = useTerminal((s) => s.showRoute);
  const showAccessible = useTerminal((s) => s.showAccessible);
  const zone = selected ? ZONES.find((z) => z.code === selected) : undefined;
  const split = levelBaseY(2) - 0.1;

  const route = useMemo(() => {
    if (!zone || !showRoute) return [] as { d: string; floor: 1 | 2 }[];
    const points = routeTo(zone);
    const l1 = points.filter((p) => p[1] < split);
    const l2 = points.filter((p) => p[1] >= split);
    if (zone.floor === 1) return [{ d: l1.map(([x, , z]) => `${x},${ty(z)}`).join(" "), floor: 1 as const }];
    return [
      { d: l1.map(([x, , z]) => `${x},${ty(z)}`).join(" "), floor: 1 as const },
      { d: l2.map(([x, , z]) => `${x},${ty(z)}`).join(" "), floor: 2 as const },
    ];
  }, [zone, showRoute, split]);

  const accessible = useMemo(
    () => (showAccessible && floor === 1 ? ACCESSIBLE_ROUTE.map(([x, z]) => `${x},${ty(z)}`).join(" ") : null),
    [showAccessible, floor],
  );
  const here = route.find((r) => r.floor === floor);
  const start = here?.d.split(" ")[0];
  const end = here?.d.split(" ").at(-1);

  return (
    <g pointerEvents="none" transform={`translate(0 ${y0})`}>
      {accessible && (
        <polyline points={accessible} fill="none" stroke="#1f7a4d" strokeWidth={2.2} strokeDasharray="7 5" strokeLinecap="square" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      )}
      {here && (
        <>
          <polyline points={here.d} fill="none" stroke="#ff4b2b" strokeWidth={3} strokeLinecap="square" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {start && <circle cx={start.split(",")[0]} cy={start.split(",")[1]} r={1.5} fill="#ff4b2b" />}
          {end && (
            <circle cx={end.split(",")[0]} cy={end.split(",")[1]} r={2.1} fill="none" stroke="#ff4b2b" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          )}
        </>
      )}
    </g>
  );
}

function PlanLevel({ floor, y0, compact }: { floor: 1 | 2; y0: number; compact: boolean }) {
  const units = ZONES.filter((z) => z.floor === floor && (z.kind === "outlet" || z.kind === "vacant" || z.kind === "kiosk"));
  const facilities = ZONES.filter((z) => z.floor === floor && z.kind !== "outlet" && z.kind !== "vacant" && z.kind !== "kiosk");
  return (
    <g transform={`translate(0 ${y0})`}>
      <text x={-MARGIN.left + 2} y={-3} fontSize={2.4} fontWeight={800} fill="#111111" className="font-sans uppercase" letterSpacing={0.2}>
        Level 0{floor}
      </text>
      <text x={-MARGIN.left + 2} y={0.4} fontSize={1.6} fontWeight={500} fill="#6e6e6a" className="font-mono uppercase">
        {floor === 1 ? "Ground · arrivals · concourse" : "Mezzanine · bridge · upper units"}
      </text>

      {/* Site: plaza, boulevard and the metro walkway */}
      <rect x={-MARGIN.left} y={-MARGIN.top} width={VIEW_W} height={VIEW_H} fill="#ecebe6" />
      <rect x={-MARGIN.left} y={ty(D)} width={MARGIN.left - 2} height={D} fill="#dcdad3" />
      <rect x={W + 2} y={ty(26)} width={MARGIN.right - 2} height={8} fill="#dcdad3" />
      <line x1={-MARGIN.left} y1={ty(26)} x2={W + MARGIN.right} y2={ty(26)} stroke="#c9c6bd" strokeWidth={1} vectorEffect="non-scaling-stroke" />

      {/* Shell and back-of-house strips */}
      <rect x={0} y={0} width={W} height={D} fill="#f4f3ef" stroke="#111111" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      <rect x={0} y={ty(D)} width={W} height={BUILDING.bohDepth} fill={`url(#${HATCH})`} />
      <rect x={0} y={ty(BUILDING.bohDepth)} width={W} height={BUILDING.bohDepth} fill={`url(#${HATCH})`} />
      <line x1={0} y1={ty(BUILDING.bohDepth)} x2={W} y2={ty(BUILDING.bohDepth)} stroke="#a3a39f" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
      <line x1={0} y1={ty(D - BUILDING.bohDepth)} x2={W} y2={ty(D - BUILDING.bohDepth)} stroke="#a3a39f" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />

      {/* Shared seating in the concourse */}
      {SEATING_BANDS.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={ty(b.z + b.d)} width={b.w} height={b.d} fill="#e4e2db" />
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1={b.x + 3 + k * 12} y1={ty(b.z + b.d / 2)} x2={b.x + 11 + k * 12} y2={ty(b.z + b.d / 2)} stroke="#8f8c85" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ))}
      <text x={BUILDING.concourse.x0 + 2} y={ty(22) + 0.7} fontSize={1.9} fontWeight={700} fill="#8f8c85" className="font-sans uppercase" letterSpacing={0.3} pointerEvents="none">
        Concourse
      </text>

      {floor === 1 && (
        <>
          {/* West hall is open to the concourse; both halls are double height */}
          <line x1={20} y1={ty(14)} x2={20} y2={ty(30)} stroke="#c9c6bd" strokeWidth={1} strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
          <line x1={140} y1={ty(14)} x2={140} y2={ty(30)} stroke="#c9c6bd" strokeWidth={1} strokeDasharray="3 2" vectorEffect="non-scaling-stroke" />
        </>
      )}

      {facilities.map((z) => (
        <FacilityShape key={z.id} zone={z} y0={0} />
      ))}
      {units.map((z) => (
        <UnitShape key={z.id} zone={z} y0={0} compact={compact} />
      ))}
      <RouteLines floor={floor} y0={0} />
    </g>
  );
}

export function TerminalMap2d({ className, label = "Terminal 40 floor plan" }: { className?: string; label?: string }) {
  const floor = useTerminal((s) => s.floor);
  const compact = !useIsDesktop();
  const stacked = floor === "all" || floor === "exploded";
  const height = stacked ? VIEW_H * 2 + GAP : VIEW_H;
  return (
    <div className={cn("relative size-full overflow-auto", className)} data-lenis-prevent>
      <svg
        viewBox={`${-MARGIN.left} ${-MARGIN.top} ${VIEW_W} ${height}`}
        className="block h-auto w-full min-w-[720px] max-w-[1500px]"
        role="group"
        aria-label={label}
      >
        <defs>
          <pattern id={HATCH} width={2} height={2} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={2} stroke="#b5b2a9" strokeWidth={0.7} />
          </pattern>
        </defs>
        <g transform={`translate(0 ${MARGIN.top})`}>
          <PlanLevel floor={1} y0={0} compact={compact} />
          {stacked && <PlanLevel floor={2} y0={VIEW_H + GAP - MARGIN.top - MARGIN.bottom + 0} compact={compact} />}
        </g>
        {/* Compass and scale */}
        <g transform={`translate(${W + MARGIN.right - 6} ${-MARGIN.top + 7})`} pointerEvents="none">
          <polygon points="0,-4 1.4,0 0,-1 -1.4,0" fill="#111111" />
          <text x={0} y={3} textAnchor="middle" fontSize={2} fontWeight={800} fill="#111111" className="font-mono">
            N
          </text>
        </g>
      </svg>
    </div>
  );
}

export const PLAN_FLOOR_LABEL: Record<FloorMode, string> = {
  all: "All levels",
  "1": "Level 01",
  "2": "Level 02",
  exploded: "Exploded",
};
