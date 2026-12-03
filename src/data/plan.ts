/**
 * The architectural plan of Terminal 40 — single source of truth for the
 * real-time 3D model, the 2D SVG map, route highlighting and the leasing
 * visualisation. All dimensions are in metres. Origin is the south-west
 * corner of the building; x runs west → east, z runs south → north.
 */

export const BUILDING = {
  length: 160,
  depth: 44,
  /** Double-height central concourse. */
  concourse: { x0: 20, x1: 140, z0: 14, z1: 30 },
  halls: {
    west: { x0: 0, x1: 20 },
    east: { x0: 140, x1: 160 },
  },
  bayRun: { x0: 20, x1: 140 },
  unitDepth: 10,
  bohDepth: 4,
  levels: { l1Height: 5, l2Height: 4.5, slab: 0.6 },
  northUnits: { z0: 30, z1: 40 },
  southUnits: { z0: 4, z1: 14 },
  northBoh: { z0: 40, z1: 44 },
  southBoh: { z0: 0, z1: 4 },
  /** Vertical offsets used by the exploded view. */
  explode: { level2: 13, roof: 26 },
} as const;

export type ZoneKind =
  | "outlet"
  | "vacant"
  | "restroom"
  | "core"
  | "family"
  | "concierge"
  | "entrance"
  | "exit"
  | "kiosk"
  | "bridge"
  | "boh"
  | "seating"
  | "planter";

export type ZoneSide = "north" | "south" | "west" | "east" | "centre";

export type Zone = {
  id: string;
  floor: 1 | 2;
  x: number;
  z: number;
  w: number;
  d: number;
  side: ZoneSide;
  kind: ZoneKind;
  label?: string;
  /** Unit code, e.g. G-07 */
  code?: string;
  /** Outlet slug when the zone is let to a restaurant. */
  slug?: string;
  /** Facility icon key for the 2D map. */
  icon?: "restroom" | "lift" | "escalator" | "family" | "info" | "entrance" | "exit" | "bridge";
};

/** [slug, width] — west → east along the bay run. `null` = vacant. */
type Slot = [slug: string | null, width: number];

const groundNorth: Slot[] = [
  ["subway", 10],
  ["kfc", 10],
  ["dominos", 10],
  ["pizza-hut", 10],
  ["mcdonalds", 12],
  ["burger-king", 10],
  ["starbucks", 10],
  ["costa-coffee", 10],
  ["taco-bell", 10],
  ["popeyes", 12],
  ["wendys", 16],
];

const groundSouth: Slot[] = [
  ["dunkin", 12],
  ["tim-hortons", 12],
  ["krispy-kreme", 10],
  ["baskin-robbins", 10],
  ["haagen-dazs", 10],
  ["belgian-waffle-co", 10],
  ["barista", 10],
  ["chaayos", 12],
  ["chai-point", 12],
  ["haldirams", 12],
  [null, 10],
];

const upperNorth: Slot[] = [
  ["wow-momo", 10],
  ["wow-china", 12],
  [null, 12],
  ["rolls-mania", 10],
  ["theobroma", 12],
  ["third-wave-coffee", 10],
  ["blue-tokai", 8],
  ["california-burrito", 12],
  ["sbarro", 12],
  ["bikanervala", 12],
  ["saravana-bhavan", 10],
];

const upperSouth: Slot[] = [
  ["sagar-ratna", 10],
  ["moti-mahal", 12],
  ["biryani-blues", 12],
  ["nandos", 12],
  [null, 12],
  ["kizuna-ramen", 10],
  ["hanok-kitchen", 10],
  [null, 12],
  ["zeitoun", 12],
  ["pitika", 10],
  ["leaf-ladle", 8],
];

const FLOORS = { ground: { prefix: "G", floor: 1 as const }, upper: { prefix: "U", floor: 2 as const } };

/** `offset` is the bay index the run continues from (the south runs number on from the north runs). */
function buildBayRun(slots: Slot[], side: "north" | "south", level: "ground" | "upper", offset = 0): Zone[] {
  const { prefix, floor } = FLOORS[level];
  const band = side === "north" ? BUILDING.northUnits : BUILDING.southUnits;
  let x = BUILDING.bayRun.x0;
  let index = offset;
  return slots.map(([slug, w]) => {
    index += 1;
    const code = `${prefix}-${String(index).padStart(2, "0")}`;
    const zone: Zone = {
      id: code,
      floor,
      x,
      z: band.z0,
      w,
      d: BUILDING.unitDepth,
      side,
      kind: slug ? "outlet" : "vacant",
      code,
      slug: slug ?? undefined,
    };
    x += w;
    return zone;
  });
}

const facility = (
  id: string,
  floor: 1 | 2,
  x: number,
  z: number,
  w: number,
  d: number,
  kind: ZoneKind,
  label: string,
  side: ZoneSide,
  icon?: Zone["icon"],
): Zone => ({ id, floor, x, z, w, d, kind, label, side, icon });

const Facilities: Zone[] = [
  // --- West hall (main entrance) -------------------------------------------
  facility("entrance-west", 1, -2, 17, 2, 10, "entrance", "Main entrance · Meridian Boulevard", "west", "entrance"),
  facility("restroom-w-n", 1, 2, 30, 10, 12, "restroom", "Restrooms · Accessible WC · Baby change", "west", "restroom"),
  facility("restroom-w-s", 1, 2, 2, 10, 12, "restroom", "Restrooms · Accessible WC", "west", "restroom"),
  facility("family-w", 1, 13, 2, 6, 12, "family", "Family room · Nursing room", "west", "family"),
  facility("core-w", 1, 13, 30, 6, 12, "core", "Escalators · Lifts · Stairs", "west", "escalator"),
  facility("concierge-w", 1, 4, 27, 4, 2, "concierge", "Concierge · Wheelchairs", "west", "info"),
  facility("restroom-w-n-l2", 2, 2, 30, 10, 12, "restroom", "Restrooms · Accessible WC", "west", "restroom"),
  facility("family-w-l2", 2, 13, 2, 6, 12, "family", "Family room · Nursing room", "west", "family"),
  facility("core-w-l2", 2, 13, 30, 6, 12, "core", "Escalators · Lifts · Stairs", "west", "lift"),
  // --- East hall -------------------------------------------------------------
  facility("entrance-east", 1, 160, 17, 2, 10, "entrance", "East entrance · Metro walkway", "east", "entrance"),
  facility("restroom-e-n", 1, 148, 30, 10, 12, "restroom", "Restrooms · Accessible WC · Baby change", "east", "restroom"),
  facility("restroom-e-s", 1, 148, 2, 10, 12, "restroom", "Restrooms · Accessible WC", "east", "restroom"),
  facility("family-e", 1, 141, 2, 6, 12, "family", "Family room · Nursing room", "east", "family"),
  facility("core-e", 1, 141, 30, 6, 12, "core", "Escalators · Lifts · Stairs", "east", "escalator"),
  facility("restroom-e-n-l2", 2, 148, 30, 10, 12, "restroom", "Restrooms · Accessible WC", "east", "restroom"),
  facility("family-e-l2", 2, 141, 2, 6, 12, "family", "Family room · Nursing room", "east", "family"),
  facility("core-e-l2", 2, 141, 30, 6, 12, "core", "Escalators · Lifts · Stairs", "east", "lift"),
  // --- Emergency exits through back-of-house ---------------------------------
  facility("exit-boh-n", 1, 78, 44, 4, 1, "exit", "Emergency exit · North service lane", "north", "exit"),
  facility("exit-boh-s", 1, 78, -1, 4, 1, "exit", "Emergency exit · South service lane", "south", "exit"),
  // --- Concourse -------------------------------------------------------------
  { id: "K-01", floor: 1, x: 77, z: 20, w: 6, d: 4, side: "centre", kind: "kiosk", code: "K-01", label: "Concourse kiosk island" },
  facility("bridge", 2, 77, 14, 6, 16, "bridge", "Mezzanine bridge", "centre", "bridge"),
];

export type SeatingBand = { x: number; z: number; w: number; d: number };
export const SEATING_BANDS: SeatingBand[] = [
  { x: 26, z: 15.5, w: 46, d: 5 },
  { x: 26, z: 23.5, w: 46, d: 5 },
  { x: 88, z: 15.5, w: 46, d: 5 },
  { x: 88, z: 23.5, w: 46, d: 5 },
];

/** Step-free accessible route along the concourse centre line (x,z pairs). */
export const ACCESSIBLE_ROUTE: [number, number][] = [
  [-14, 22],
  [0, 22],
  [16, 22],
  [16, 28],
  [16, 22],
  [72, 22],
  [74, 17.4],
  [86, 17.4],
  [90, 22],
  [144, 22],
  [144, 28],
  [144, 22],
  [160, 22],
  [174, 22],
];

export const EXITS: { id: string; label: string; x: number; z: number }[] = [
  { id: "west", label: "West entrance", x: 0, z: 22 },
  { id: "east", label: "East entrance", x: 160, z: 22 },
  { id: "north", label: "North service exit", x: 80, z: 44 },
  { id: "south", label: "South service exit", x: 80, z: 0 },
];

export const ZONES: Zone[] = [
  ...buildBayRun(groundNorth, "north", "ground"),
  ...buildBayRun(groundSouth, "south", "ground", groundNorth.length),
  ...buildBayRun(upperNorth, "north", "upper"),
  ...buildBayRun(upperSouth, "south", "upper", upperNorth.length),
  ...Facilities,
];

export const UNIT_ZONES: Zone[] = ZONES.filter((z) => z.kind === "outlet" || z.kind === "vacant" || z.kind === "kiosk");
export const SELECTABLE_ZONES: Zone[] = UNIT_ZONES;

export const ZONE_BY_CODE = new Map(ZONES.map((z) => [z.code ?? z.id, z]));
export const ZONE_BY_SLUG = new Map(UNIT_ZONES.filter((z) => z.slug).map((z) => [z.slug as string, z]));

/** Storefront centre point and the outward-facing normal (into the concourse). */
export function storefrontOf(zone: Zone): { cx: number; cz: number; nx: number; nz: number; width: number } {
  switch (zone.side) {
    case "north":
      return { cx: zone.x + zone.w / 2, cz: zone.z, nx: 0, nz: -1, width: zone.w };
    case "south":
      return { cx: zone.x + zone.w / 2, cz: zone.z + zone.d, nx: 0, nz: 1, width: zone.w };
    case "west":
      return { cx: zone.x, cz: zone.z + zone.d / 2, nx: 1, nz: 0, width: zone.d };
    case "east":
      return { cx: zone.x + zone.w, cz: zone.z + zone.d / 2, nx: -1, nz: 0, width: zone.d };
    default:
      return { cx: zone.x + zone.w / 2, cz: zone.z + zone.d / 2, nx: 0, nz: -1, width: zone.w };
  }
}

/** Base height (top of structural slab) for a level. */
export function levelBaseY(floor: 1 | 2): number {
  // Finished floor level: ground, or on top of the structural slab.
  return floor === 1 ? 0 : BUILDING.levels.l1Height + BUILDING.levels.slab;
}

/** Walk route from the main west entrance to a unit, as [x, y, z] waypoints. */
export function routeTo(zone: Zone): [number, number, number][] {
  const { cx, cz } = storefrontOf(zone);
  const y1 = levelBaseY(1) + 0.25;
  if (zone.floor === 1) {
    if (zone.side === "centre") return [[0, y1, 22], [cx - zone.w / 2 - 1.5, y1, 22]];
    // The island kiosk (x 77–83) sits on the centre line; slip around its south side.
    const aisle: [number, number, number][] = cx > 76 ? [[72, y1, 22], [74, y1, 17.4], [86, y1, 17.4], [90, y1, 22]] : [];
    const approach: [number, number, number][] = cx > 76 ? [[cx, y1, 22]] : [];
    return [[0, y1, 22], ...aisle, ...approach, [cx, y1, cz + (zone.side === "north" ? 1.2 : -1.2)]];
  }
  const y2 = levelBaseY(2) + 0.25;
  const coreX = cx < 80 ? 17 : 143;
  const walkZ = zone.side === "north" ? 28 : 16;
  return [
    [0, y1, 22],
    [coreX, y1, 22],
    [coreX, y1, 28],
    [coreX, y2, 28],
    [coreX, y2, walkZ],
    [cx, y2, walkZ],
    [cx, y2, cz + (zone.side === "north" ? 1.2 : -1.2)],
  ];
}

if (process.env.NODE_ENV !== "production") {
  for (const [name, run] of [["groundNorth", groundNorth], ["groundSouth", groundSouth], ["upperNorth", upperNorth], ["upperSouth", upperSouth]] as const) {
    const total = run.reduce((s, [, w]) => s + w, 0);
    if (total !== BUILDING.bayRun.x1 - BUILDING.bayRun.x0) {
      throw new Error(`Plan error: ${name} bays sum to ${total}m, expected ${BUILDING.bayRun.x1 - BUILDING.bayRun.x0}m`);
    }
  }
  const occupied = ZONES.filter((z) => z.kind === "outlet");
  if (occupied.length !== 40) throw new Error(`Plan error: expected 40 outlets, found ${occupied.length}`);
  // Unit codes must be unique or the code lookup would silently drop zones.
  if (ZONE_BY_CODE.size !== ZONES.length) throw new Error(`Plan error: ${ZONES.length - ZONE_BY_CODE.size} duplicate zone codes`);
  if (ZONE_BY_SLUG.size !== 40) throw new Error(`Plan error: expected 40 slugged zones, found ${ZONE_BY_SLUG.size}`);
}
