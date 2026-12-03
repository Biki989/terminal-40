export type CuisineId =
  | "burgers"
  | "chicken"
  | "pizza"
  | "sandwiches"
  | "coffee"
  | "chai"
  | "donuts"
  | "desserts"
  | "mexican"
  | "street"
  | "asian"
  | "south-indian"
  | "north-indian"
  | "grill"
  | "mediterranean"
  | "assamese"
  | "healthy";

export type DietaryId = "veg" | "vegan" | "gluten-free" | "jain" | "eggless";

export type OutletCategory = "Quick service" | "Café" | "Dessert & ice cream" | "Fast casual" | "Casual dining";

export type MenuItem = {
  name: string;
  description?: string;
  /** Illustrative price in INR. */
  price: number;
  veg: boolean;
};

export type MenuSection = {
  section: string;
  note?: string;
  items: MenuItem[];
};

export type SignatureDish = {
  name: string;
  description: string;
  /** Illustrative price in INR. */
  price: number;
};

export type OpeningHours = {
  /** ISO weekday, 1 = Monday … 7 = Sunday */
  weekday: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, { open: string; close: string }>;
};

export type Restaurant = {
  id: number;
  slug: string;
  name: string;
  /** Short letters used for the typographic identity tile. */
  monogram: string;
  cuisine: CuisineId;
  category: OutletCategory;
  /** Unit code on the floor plan, e.g. G-07. */
  unit: string;
  floor: 1 | 2;
  status: "open" | "coming_soon";
  openingDate?: string;
  featured: boolean;
  tagline: string;
  /** Two short paragraphs introducing the brand. */
  description: [string, string];
  /** Brand accent used sparingly on the outlet page. */
  accent: string;
  priceBand: 1 | 2 | 3;
  dietary: DietaryId[];
  hours: OpeningHours;
  signature: SignatureDish[];
  menu: MenuSection[];
  offer?: { title: string; body: string };
  images: { dish: string; space: string };
};

export type EventCategory = "Festival" | "Opening" | "Live music" | "Workshop" | "Seasonal" | "Weekend" | "Offer";

export type TerminalEvent = {
  id: number;
  slug: string;
  title: string;
  kicker: string;
  categories: EventCategory[];
  start: string; // ISO date
  end: string;
  time: string;
  location: string;
  price: string;
  summary: string;
  body: string[];
  schedule: { time: string; what: string }[];
  goodToKnow: string[];
  image: string;
  related: string[];
};
