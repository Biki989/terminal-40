/** Camera framing helpers shared by the 3D scene and the walkthrough. */
import { Vector3 } from "three";
import { BUILDING, storefrontOf, type Zone, levelBaseY } from "@/data/plan";

export const FOV = 32;
export const MIN_DISTANCE = 6;
export const MAX_DISTANCE = 380;

export type Framing = { position: Vector3; target: Vector3; /** Metres that must remain visible across the frame. */ fitWidth: number };

/** The hero angle: from the south-west, low enough to read the façade rhythm. */
export const OVERVIEW: Framing = {
  position: new Vector3(-52, 62, -98),
  target: new Vector3(78, 3, 22),
  fitWidth: 170,
};

export const TOP: Framing = {
  position: new Vector3(80, 150, 22.01),
  target: new Vector3(80, 0, 22),
  fitWidth: 190,
};

/** Framing per floor mode when nothing is selected. */
export const LEVEL_FRAMING: Record<"all" | "1" | "2" | "exploded", Framing> = {
  all: OVERVIEW,
  exploded: { position: new Vector3(-92, 92, -132), target: new Vector3(78, 16, 22), fitWidth: 190 },
  "1": { position: new Vector3(-18, 96, -92), target: new Vector3(78, 1, 22), fitWidth: 180 },
  "2": { position: new Vector3(-24, 88, -100), target: new Vector3(78, 8, 22), fitWidth: 180 },
};

export function framingFor(zone: Zone, mode: "all" | "1" | "2" | "exploded" = "all"): Framing {
  const lift = levelOffset(zone.floor, mode);
  const base = levelBaseY(zone.floor) + lift;
  if (zone.side === "centre") {
    // Island kiosk: look down onto it from the south-west aisle.
    const cx = zone.x + zone.w / 2;
    const cz = zone.z + zone.d / 2;
    return { position: new Vector3(cx - 9, base + 5.5, cz + 10), target: new Vector3(cx, base + 1.4, cz), fitWidth: 18 };
  }
  const { cx, cz, nx, nz, width } = storefrontOf(zone);
  const lateral = zone.side === "north" || zone.side === "south" ? -width * 0.35 : 0;
  // An upper-level unit in "all levels" mode lifts the roof (see LevelAnimation) and is framed like any other.
  const distance = Math.max(16, width * 1.6);
  return {
    position: new Vector3(cx + nx * distance * 0.8 + lateral, base + 9, cz + nz * distance * 0.8),
    target: new Vector3(cx, base + 2.2, cz),
    fitWidth: width + 6,
  };
}

/**
 * Push the camera back along its own sight line until `fitWidth` metres fit
 * horizontally, so portrait phones still see the whole building.
 */
export function fitAspect(framing: Framing, aspect: number): Framing {
  const offset = framing.position.clone().sub(framing.target);
  const distance = offset.length();
  const halfFov = (FOV * Math.PI) / 360;
  const needed = framing.fitWidth / (2 * Math.tan(halfFov) * Math.max(0.4, aspect));
  if (needed <= distance) return framing;
  const k = Math.min(MAX_DISTANCE, needed) / distance;
  return { position: framing.target.clone().add(offset.multiplyScalar(k)), target: framing.target.clone(), fitWidth: framing.fitWidth };
}

/** Vertical offset of a zone's level in the exploded view. */
export function levelOffset(floor: 1 | 2, mode: string): number {
  if (mode !== "exploded") return 0;
  return floor === 2 ? BUILDING.explode.level2 : 0;
}

/** Guided first-person path: in through the west doors, along the concourse, up the east core, back across the mezzanine bridge. */
export function walkthroughPath(): Vector3[] {
  const y1 = levelBaseY(1) + 1.65;
  const y2 = levelBaseY(2) + 1.65;
  return [
    new Vector3(-24, y1, 22),
    new Vector3(-10, y1, 22),
    new Vector3(4, y1, 22),
    new Vector3(17, y1, 22),
    new Vector3(24, y1, 22),
    new Vector3(48, y1, 21.8),
    new Vector3(70, y1, 22),
    new Vector3(74, y1, 17.4),
    new Vector3(86, y1, 17.4),
    new Vector3(91, y1, 22),
    new Vector3(120, y1, 22),
    new Vector3(137, y1, 22),
    new Vector3(146, y1, 26),
    new Vector3(150, y1, 36),
    new Vector3(150, y1 + 0.4, 37.5),
    new Vector3(150, y2, 37.5),
    new Vector3(150, y2, 30),
    new Vector3(138, y2, 28),
    new Vector3(110, y2, 28),
    new Vector3(88, y2, 27.5),
    new Vector3(83, y2, 22.5),
    new Vector3(79, y2, 21.5),
    new Vector3(77, y2, 16.5),
    new Vector3(56, y2, 16),
    new Vector3(30, y2, 16),
    new Vector3(18, y2, 17),
    new Vector3(12, y2, 22),
  ];
}

export const BUILDING_BOUNDS = {
  minX: -12,
  maxX: BUILDING.length + 12,
  minZ: -12,
  maxZ: BUILDING.depth + 12,
  maxY: BUILDING.levels.l1Height + BUILDING.levels.l2Height + BUILDING.levels.slab + 16,
};
