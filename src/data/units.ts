import { ZONE_BY_CODE } from "./plan";

export type Unit = {
  /** Plan code, e.g. G-22 */
  code: string;
  name: string;
  floor: 1 | 2;
  /** Position in the building, in words. */
  position: string;
  /** Interior dimensions in metres. */
  width: number;
  depth: number;
  /** Gross lettable area in m². */
  area: number;
  /** Clear ceiling height in metres. */
  height: number;
  /** Storefront width in metres. */
  frontage: number;
  frontageType: string;
  condition: "Warm shell" | "Cold shell" | "Fitted";
  powerKw: number;
  gas: boolean;
  /** Exhaust capacity in m³/h. */
  exhaust: number;
  greaseTrap: boolean;
  water: string;
  delivery: string;
  floorLoading: "5.0 kN/m²" | "4.0 kN/m²";
  bestFor: string;
  available: string;
  rent: string;
  image: string;
  /** Key selling points. */
  highlights: string[];
};

const warmShell: Pick<Unit, "condition" | "greaseTrap" | "water" | "floorLoading"> = {
  condition: "Warm shell",
  greaseTrap: true,
  water: "Treated water supply, 25 mm",
  floorLoading: "5.0 kN/m²",
};

export const UNITS: Unit[] = [
  {
    code: "G-22",
    name: "The Corner Unit",
    floor: 1,
    position: "Ground floor · South wing · East corner, beside the metro entrance",
    width: 10,
    depth: 10,
    area: 100,
    height: 4.2,
    frontage: 10,
    frontageType: "Full-height glass to the concourse, with a secondary glazed return to the east hall",
    ...warmShell,
    powerKw: 45,
    gas: true,
    exhaust: 6000,
    delivery: "Level · Via the south service lane, 2.4 m doors",
    bestFor: "A flagship quick-service or casual-dining brand that wants the first and last unit every metro passenger walks past.",
    available: "Immediately",
    rent: "₹6,20,000 per month",
    image: "arch/leasing-unit-a",
    highlights: [
      "Dual aspect: concourse frontage and east-hall return",
      "Three-minute walk from the east entrance and metro walkway",
      "Fitted extraction shaft to roof; 6,000 m³/h",
      "Adjacent to the main escalator and lift core",
    ],
  },
  {
    code: "U-03",
    name: "The Bridge Unit",
    floor: 2,
    position: "Level 2 · North mezzanine · Opposite the mezzanine bridge, above the west concourse",
    width: 12,
    depth: 10,
    area: 120,
    height: 3.8,
    frontage: 12,
    frontageType: "Glass to the mezzanine walkway with balcony seating overlooking the concourse",
    ...warmShell,
    powerKw: 40,
    gas: true,
    exhaust: 5000,
    delivery: "Via the east goods lift, 2.0 m × 2.4 m",
    bestFor: "A sit-down café, bar or dessert concept that trades on the view down into the double-height concourse.",
    available: "1 February 2027",
    rent: "₹5,40,000 per month",
    image: "arch/leasing-unit-b",
    highlights: [
      "Twelve metres of mezzanine frontage with room for 24 balcony seats",
      "Directly opposite the music bridge — the Thursday night audience",
      "Skylight overhead: the brightest unit on the upper level",
      "Shared terrace licence with the neighbouring coffee bars",
    ],
  },
  {
    code: "U-16",
    name: "The Skylight Unit",
    floor: 2,
    position: "Level 2 · South mezzanine · Centre of the bay run, beside the west lift core",
    width: 12,
    depth: 10,
    area: 120,
    height: 3.8,
    frontage: 12,
    frontageType: "Full glass to the south mezzanine walkway, with a solid side wall for a feature kitchen line",
    ...warmShell,
    powerKw: 50,
    gas: true,
    exhaust: 7000,
    delivery: "Via the west goods lift, 2.0 m × 2.4 m",
    bestFor: "A high-volume Asian or Indian kitchen: the highest extraction capacity and power on the mezzanine.",
    available: "Immediately",
    rent: "₹5,10,000 per month",
    image: "arch/leasing-unit-c",
    highlights: [
      "Highest extraction on Level 2 — 7,000 m³/h — and 50 kW power",
      "Ten metres from the escalator landing and the west lift core",
      "Solid party wall suits a tandoor, wok line or open kitchen",
      "Comes with a fitted cold room and dry store",
    ],
  },
  {
    code: "U-19",
    name: "The Central Unit",
    floor: 2,
    position: "Level 2 · South mezzanine · Mid-bay, opposite the north mezzanine bridge stair",
    width: 12,
    depth: 10,
    area: 120,
    height: 3.8,
    frontage: 12,
    frontageType: "Glass to the walkway with a wide opening onto the shared mezzanine terrace",
    condition: "Cold shell",
    powerKw: 30,
    gas: false,
    exhaust: 0,
    greaseTrap: false,
    water: "Treated water supply, 25 mm",
    floorLoading: "4.0 kN/m²",
    delivery: "Via the east goods lift, 2.0 m × 2.4 m",
    bestFor: "A retail-led or grab-and-go concept — bakery, chocolatier, specialty grocer — that does not need a kitchen.",
    available: "15 January 2027",
    rent: "₹4,80,000 per month",
    image: "arch/leasing-unit-d",
    highlights: [
      "Lowest rent per square foot on the mezzanine",
      "Twelve-metre frontage opening onto the shared terrace seating",
      "Cold shell: fit out to your own brand standard",
      "Gas and extraction can be added by agreement (adjacent riser)",
    ],
  },
  {
    code: "K-01",
    name: "The Island Kiosk",
    floor: 1,
    position: "Ground floor · Central concourse island, directly under the skylight",
    width: 6,
    depth: 4,
    area: 24,
    height: 3.0,
    frontage: 20,
    frontageType: "Four-sided open kiosk with a solid back-of-house spine",
    condition: "Fitted",
    powerKw: 20,
    gas: false,
    exhaust: 1500,
    greaseTrap: false,
    water: "Potable supply and waste, 15 mm",
    floorLoading: "5.0 kN/m²",
    delivery: "By concourse trolley before 10:00 daily",
    bestFor: "A juice, coffee, dessert or confectionery brand that wants to be the single object at the centre of the room.",
    available: "Immediately",
    rent: "₹2,10,000 per month",
    image: "arch/leasing-unit-e",
    highlights: [
      "The only four-sided unit in the building, under the ridge skylight",
      "Fitted: counter, chiller, sink and POS cabling in place",
      "Twenty-metre perimeter for the highest footfall in the terminal",
      "Shorter 3-year term available for first-time operators",
    ],
  },
];

export const UNIT_BY_CODE = new Map(UNITS.map((u) => [u.code, u]));

export function getUnit(code: string): Unit | undefined {
  return UNIT_BY_CODE.get(code);
}

if (process.env.NODE_ENV !== "production") {
  // Every vacant zone on the plan must have exactly one leasing listing, and vice versa.
  const vacantZones = [...ZONE_BY_CODE.values()].filter((z) => z.kind === "vacant" || z.kind === "kiosk");
  if (vacantZones.length !== UNITS.length) {
    throw new Error(`Leasing data error: plan has ${vacantZones.length} vacant zones but ${UNITS.length} listings`);
  }
  for (const u of UNITS) {
    const zone = ZONE_BY_CODE.get(u.code);
    if (!zone || (zone.kind !== "vacant" && zone.kind !== "kiosk")) {
      throw new Error(`Leasing data error: ${u.code} is not a vacant zone on the plan`);
    }
    if (zone.w !== u.width || zone.d !== u.depth) {
      throw new Error(`Leasing data error: ${u.code} dimensions ${u.width}×${u.depth} do not match plan ${zone.w}×${zone.d}`);
    }
    if (u.width * u.depth !== u.area) throw new Error(`Leasing data error: ${u.code} area`);
  }
}
