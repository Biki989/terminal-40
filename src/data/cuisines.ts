import type { CuisineId, DietaryId } from "./types";

export type Cuisine = { id: CuisineId; name: string; short: string };

export const CUISINES: Cuisine[] = [
  { id: "burgers", name: "Burgers", short: "Burgers" },
  { id: "chicken", name: "Fried Chicken", short: "Chicken" },
  { id: "pizza", name: "Pizza", short: "Pizza" },
  { id: "sandwiches", name: "Sandwiches & Subs", short: "Sandwiches" },
  { id: "coffee", name: "Coffee", short: "Coffee" },
  { id: "chai", name: "Chai & Tea", short: "Chai" },
  { id: "donuts", name: "Donuts & Bakes", short: "Donuts" },
  { id: "desserts", name: "Ice Cream & Desserts", short: "Desserts" },
  { id: "mexican", name: "Mexican & Burritos", short: "Mexican" },
  { id: "street", name: "Sweets, Chaat & Rolls", short: "Street food" },
  { id: "asian", name: "Asian — Momos, Noodles, Ramen & Korean", short: "Asian" },
  { id: "south-indian", name: "South Indian", short: "South Indian" },
  { id: "north-indian", name: "North Indian & Biryani", short: "North Indian" },
  { id: "grill", name: "Flame Grill", short: "Flame grill" },
  { id: "mediterranean", name: "Mediterranean", short: "Mediterranean" },
  { id: "assamese", name: "Assamese Kitchen", short: "Assamese" },
  { id: "healthy", name: "Healthy & Salads", short: "Healthy" },
];

export const CUISINE_MAP = new Map(CUISINES.map((c) => [c.id, c]));

export function cuisineName(id: CuisineId): string {
  return CUISINE_MAP.get(id)?.name ?? id;
}

export const DIETARY: { id: DietaryId; label: string }[] = [
  { id: "veg", label: "Vegetarian options" },
  { id: "vegan", label: "Vegan options" },
  { id: "gluten-free", label: "Gluten-free options" },
  { id: "jain", label: "Jain options" },
  { id: "eggless", label: "Eggless" },
];

export const DIETARY_LABEL = new Map(DIETARY.map((d) => [d.id, d.label]));
