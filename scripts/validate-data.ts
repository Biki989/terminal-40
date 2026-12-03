// Validates the content layer: 40 restaurants with unique ids/slugs/units,
// every restaurant mapped to a plan zone, images defined, events consistent.
// Usage: bun scripts/validate-data.ts
import { RESTAURANTS, ACTIVE_CUISINES } from "../src/data/restaurants";
import { EVENTS, EVENT_CATEGORIES } from "../src/data/events";
import { UNITS } from "../src/data/units";
import { CUISINES, DIETARY } from "../src/data/cuisines";
import { ZONES, ZONE_BY_SLUG, UNIT_ZONES } from "../src/data/plan";

const errors: string[] = [];
const cuisines = new Set(CUISINES.map((c) => c.id));
const dietary = new Set(DIETARY.map((d) => d.id));
const categories = new Set<string>(["Quick service", "Café", "Dessert & ice cream", "Fast casual", "Casual dining"]);
const slugs = new Set<string>();
const ids = new Set<number>();
const unitsOnPlan = new Set(UNIT_ZONES.map((z) => z.code));
const usedUnits = new Set<string>();

for (const r of RESTAURANTS) {
  const tag = `restaurant ${r.id} (${r.slug})`;
  if (ids.has(r.id)) errors.push(`${tag}: duplicate id`);
  if (slugs.has(r.slug)) errors.push(`${tag}: duplicate slug`);
  ids.add(r.id);
  slugs.add(r.slug);
  if (!cuisines.has(r.cuisine)) errors.push(`${tag}: unknown cuisine ${r.cuisine}`);
  if (!categories.has(r.category)) errors.push(`${tag}: unknown category ${r.category}`);
  for (const d of r.dietary) if (!dietary.has(d)) errors.push(`${tag}: unknown dietary ${d}`);
  if (r.description.length !== 2) errors.push(`${tag}: description must have 2 paragraphs`);
  if (r.signature.length < 3) errors.push(`${tag}: fewer than 3 signature dishes`);
  if (r.menu.length < 3) errors.push(`${tag}: fewer than 3 menu sections`);
  if (r.images.dish !== `/images/outlets/${r.slug}-dish.webp`) errors.push(`${tag}: dish image path`);
  if (r.images.space !== `/images/outlets/${r.slug}-space.webp`) errors.push(`${tag}: space image path`);
  for (const day of [1, 2, 3, 4, 5, 6, 7] as const) {
    const h = r.hours.weekday[day];
    if (!h || !/^\d\d:\d\d$/.test(h.open) || !/^\d\d:\d\d$/.test(h.close) || h.open >= h.close) {
      errors.push(`${tag}: invalid hours on weekday ${day}`);
    }
  }
  const zone = ZONE_BY_SLUG.get(r.slug);
  if (!zone) errors.push(`${tag}: no plan zone`);
  else {
    if (zone.code !== r.unit) errors.push(`${tag}: unit ${r.unit} does not match plan ${zone.code}`);
    if (zone.floor !== r.floor) errors.push(`${tag}: floor ${r.floor} does not match plan ${zone.floor}`);
    if (zone.code && usedUnits.has(zone.code)) errors.push(`${tag}: unit ${zone.code} used twice`);
    if (zone.code) usedUnits.add(zone.code);
  }
  if (r.status === "coming_soon" && !r.openingDate) errors.push(`${tag}: coming_soon without openingDate`);
  if (r.priceBand < 1 || r.priceBand > 3) errors.push(`${tag}: priceBand out of range`);
  if (!/^#[0-9A-Fa-f]{6}$/.test(r.accent)) errors.push(`${tag}: accent is not a hex colour`);
}

if (RESTAURANTS.length !== 40) errors.push(`expected 40 restaurants, got ${RESTAURANTS.length}`);
if (usedUnits.size !== 40) errors.push(`expected 40 occupied units, got ${usedUnits.size}`);
const openCount = RESTAURANTS.filter((r) => r.status === "open").length;
const featuredCount = RESTAURANTS.filter((r) => r.featured).length;
const dietCounts = Object.fromEntries(DIETARY.map((d) => [d.id, RESTAURANTS.filter((r) => r.dietary.includes(d.id)).length]));
const cuisineCounts = Object.fromEntries(ACTIVE_CUISINES.map((c) => [c, RESTAURANTS.filter((r) => r.cuisine === c).length]));
const floorCounts = { 1: RESTAURANTS.filter((r) => r.floor === 1).length, 2: RESTAURANTS.filter((r) => r.floor === 2).length };
const menuItems = RESTAURANTS.reduce((s, r) => s + r.menu.reduce((t, m) => t + m.items.length, 0), 0);

const eventSlugs = new Set<string>();
for (const e of EVENTS) {
  const tag = `event ${e.id} (${e.slug})`;
  if (eventSlugs.has(e.slug)) errors.push(`${tag}: duplicate slug`);
  eventSlugs.add(e.slug);
  if (e.start > e.end) errors.push(`${tag}: start after end`);
  if (e.categories.length === 0) errors.push(`${tag}: no categories`);
  for (const c of e.categories) if (!EVENT_CATEGORIES.includes(c)) errors.push(`${tag}: unknown category ${c}`);
  for (const rel of e.related) if (!EVENTS.some((x) => x.slug === rel)) errors.push(`${tag}: related event ${rel} does not exist`);
  if (e.body.length < 3) errors.push(`${tag}: fewer than 3 body paragraphs`);
  if (!e.image.startsWith("/images/events/")) errors.push(`${tag}: image path`);
}

for (const u of UNITS) {
  if (!unitsOnPlan.has(u.code)) errors.push(`unit ${u.code}: not on plan`);
  if (u.width * u.depth !== u.area) errors.push(`unit ${u.code}: area mismatch`);
}

const outletZones = ZONES.filter((z) => z.kind === "outlet");
console.log(
  JSON.stringify(
    {
      restaurants: RESTAURANTS.length,
      open: openCount,
      comingSoon: RESTAURANTS.length - openCount,
      featured: featuredCount,
      floors: floorCounts,
      planOutletZones: outletZones.length,
      planVacantZones: UNIT_ZONES.length - outletZones.length,
      cuisinesUsed: cuisineCounts,
      dietary: dietCounts,
      menuItems,
      events: EVENTS.length,
      leasingUnits: UNITS.map((u) => `${u.code} ${u.area}m²`),
    },
    null,
    2,
  ),
);

if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}
console.log("\nData layer valid.");
