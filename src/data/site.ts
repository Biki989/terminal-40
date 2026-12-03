export const SITE = {
  name: "Terminal 40",
  tagline: "All cravings. One destination.",
  description:
    "Terminal 40 is a contemporary architectural food destination with 40 food and beverage outlets — internationally recognised restaurants, independent cafés, dessert shops and local culinary brands under one skylit roof.",
  /** Fictional. Terminal 40 does not exist; shown as clearly illustrative. */
  location: {
    line1: "40 Meridian Boulevard, Navapura Trade District",
    line2: "Navapura 400 040",
    region: "Illustrative location",
    coordinates: { lat: 19.04, lng: 72.86 },
  },
  hours: {
    /** Public concourse hours. Outlet hours vary and are listed on each outlet page. */
    weekday: { open: "10:00", close: "23:00" },
    weekend: { open: "09:00", close: "23:30" },
  },
  contact: {
    general: "hello@terminal40.example",
    leasing: "leasing@terminal40.example",
    press: "press@terminal40.example",
    phone: "+91 0000 000 040",
  },
  social: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "YouTube", href: "https://www.youtube.com/" },
  ],
  disclaimer:
    "TERMINAL 40 is an independent, fictional portfolio concept. Third-party brand names appear as illustrative tenants to demonstrate a plausible tenant mix; no affiliation, endorsement or commercial partnership is implied or exists.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export const NAV_LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/outlets", label: "Food" },
  { href: "/events", label: "What's On" },
  { href: "/visit", label: "Visit" },
  { href: "/leasing", label: "Leasing" },
] as const;

export const STATISTICS = {
  outlets: 40,
  cuisinesMin: 12,
  levels: 2,
  seating: 920,
  // Gross floor area, m²: 160 m × 44 m footprint over two levels.
  area: 14080,
} as const;
