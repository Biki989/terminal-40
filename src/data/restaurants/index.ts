import type { CuisineId, DietaryId, Restaurant } from "../types";
import { ZONE_BY_SLUG } from "../plan";
import globalQsr from "./global-qsr";
import dessertsAndCafes from "./desserts-cafes";
import asianBakery from "./asian-bakery";
import indianAndGrills from "./indian-grills";
import fictional from "./fictional";

export const RESTAURANTS: Restaurant[] = [...globalQsr, ...dessertsAndCafes, ...asianBakery, ...indianAndGrills, ...fictional].sort(
  (a, b) => a.id - b.id,
);

export const RESTAURANT_BY_SLUG = new Map(RESTAURANTS.map((r) => [r.slug, r]));

export function getRestaurant(slug: string): Restaurant | undefined {
  return RESTAURANT_BY_SLUG.get(slug);
}

export const FEATURED_RESTAURANTS = RESTAURANTS.filter((r) => r.featured);

/** Unit code (floor plan) for an outlet, resolved from the plan rather than duplicated. */
export function unitOf(restaurant: Restaurant) {
  return ZONE_BY_SLUG.get(restaurant.slug);
}

export function restaurantsByCuisine(cuisine: CuisineId): Restaurant[] {
  return RESTAURANTS.filter((r) => r.cuisine === cuisine);
}

export function restaurantsWithDietary(dietary: DietaryId): Restaurant[] {
  return RESTAURANTS.filter((r) => r.dietary.includes(dietary));
}

/** Same cuisine first, then same category, then featured — never the outlet itself. */
export function relatedRestaurants(restaurant: Restaurant, count = 4): Restaurant[] {
  const score = (r: Restaurant) =>
    (r.cuisine === restaurant.cuisine ? 4 : 0) + (r.category === restaurant.category ? 2 : 0) + (r.featured ? 1 : 0);
  return RESTAURANTS.filter((r) => r.slug !== restaurant.slug)
    .map((r) => ({ r, s: score(r) }))
    .sort((a, b) => b.s - a.s || a.r.id - b.r.id)
    .slice(0, count)
    .map(({ r }) => r);
}

export type SortMode = "featured" | "a-z";

export function sortRestaurants(list: Restaurant[], mode: SortMode): Restaurant[] {
  if (mode === "a-z") return [...list].sort((a, b) => a.name.localeCompare(b.name));
  return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
}

export const CUISINE_ORDER: CuisineId[] = [
  "burgers",
  "pizza",
  "chicken",
  "sandwiches",
  "street",
  "mexican",
  "asian",
  "north-indian",
  "south-indian",
  "assamese",
  "mediterranean",
  "grill",
  "healthy",
  "coffee",
  "chai",
  "desserts",
  "donuts",
];

/** Cuisines that actually have at least one outlet, in display order. */
export const ACTIVE_CUISINES: CuisineId[] = CUISINE_ORDER.filter((c) => RESTAURANTS.some((r) => r.cuisine === c));

if (RESTAURANTS.length !== 40) {
  throw new Error(`Data error: expected 40 restaurants, found ${RESTAURANTS.length}`);
}
if (new Set(RESTAURANTS.map((r) => r.slug)).size !== RESTAURANTS.length) {
  throw new Error("Data error: duplicate restaurant slugs");
}
