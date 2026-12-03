import type { TerminalEvent } from "./types";

const img = (slug: string) => `events/${slug}`; // image manifest id

export const EVENTS: TerminalEvent[] = [
  {
    id: 1,
    slug: "winter-table",
    title: "The Winter Table",
    kicker: "Nine nights under the skylight",
    categories: ["Festival", "Seasonal"],
    start: "2026-12-12",
    end: "2026-12-20",
    time: "17:00 – 23:00",
    location: "Central concourse",
    price: "Free entry · Dishes from ₹99",
    summary:
      "For nine evenings the central concourse is given over to a long communal table: a changing line-up of twelve outlets serving one winter dish each, mulled drinks, and a programme of talks and tastings under the skylight.",
    body: [
      "The Winter Table is the terminal's first seasonal festival and the simplest idea we have had: one long table, nine nights, and a menu written by the people who cook here every day. Each evening twelve outlets — four global brands, four Indian kitchens, four independents — serve a single dish they have created for the festival, priced between ₹99 and ₹449, designed to be shared along the table.",
      "The table itself runs sixty-four metres down the centre of the concourse, dressed in linen and candlelight after five, with the skylight above going from dusk to dark over the course of dinner. Alongside the food there is a short programme each evening: a talk on single-origin coffee from the mezzanine roasters, a tasting of Assamese rice beers, a demonstration of hand-pulled noodles, a session on winter produce from the regional farms that supply the terminal.",
      "Entry is free and the table is unreserved. Dishes are ordered by QR at the table or at the counter of each participating outlet. On the final night, 20 December, the table is cleared for a single sitting at 19:30 with a fixed menu from all twelve kitchens; tickets for that sitting are ₹2,400 per person and go on sale at the concierge desk on 1 December.",
    ],
    schedule: [
      { time: "17:00", what: "Doors · mulled chai and spiced cider at the west concourse" },
      { time: "17:30", what: "First sitting along the Winter Table" },
      { time: "18:30", what: "Daily programme — talks, tastings and demonstrations (30–45 min)" },
      { time: "20:00", what: "Second sitting · the full twelve-dish menu available" },
      { time: "22:30", what: "Last orders at the table" },
    ],
    goodToKnow: [
      "The Winter Table is step-free and fully accessible from both the west and east entrances.",
      "Vegetarian, vegan and gluten-free dishes are marked on the festival menu at every outlet.",
      "Children are welcome at all sittings; high chairs are available at the concierge desk.",
      "Photography is encouraged, but tripods and flash during the talks are not.",
    ],
    image: img("winter-festival"),
    related: ["ramen-opening", "night-market", "live-music"],
  },
  {
    id: 2,
    slug: "ramen-opening",
    title: "Kizuna Ramen Opens",
    kicker: "New on the south mezzanine",
    categories: ["Opening"],
    start: "2026-12-18",
    end: "2026-12-18",
    time: "11:30 – 23:00",
    location: "Unit U-17 · South mezzanine, Level 2",
    price: "First 100 bowls half price",
    summary:
      "The terminal's newest tenant lifts the paper off the glass on 18 December. Twelve seats, an eighteen-hour tonkotsu and the first hundred bowls at half price.",
    body: [
      "Kizuna Ramen opens its doors at 11:30 on Friday 18 December, after three weeks of paper on the glass and a single line — 18.12.26 — facing the concourse. The shop is a twelve-seat counter wrapped around an open kitchen, the way the best ramen shops in Tokyo are, and the cook places the bowl in front of you with both hands.",
      "The menu on opening day is short and will stay short: four ramen, four small plates, three drinks. The Kizuna Tonkotsu is the house bowl, built on a pork broth simmered for eighteen hours and finished with chashu, an ajitama egg, wood ear mushroom and nori. The Spicy Miso and the vegetarian Yuzu Shio complete the ramen list, and there is a tsukemen for people who like their noodles on the side.",
      "The first hundred bowls on opening day are half price, and the queue will begin early. Kizuna will run a virtual queue from the concierge desk once the counter is full, so you can shop, sit or take a walk rather than stand in line. The shop is open from 11:30 to 23:00 daily from opening day onwards.",
    ],
    schedule: [
      { time: "10:30", what: "Virtual queue opens at the west concierge desk" },
      { time: "11:15", what: "Sake kagami-biraki — the ceremonial opening of the barrel" },
      { time: "11:30", what: "First bowls served" },
      { time: "14:00 – 17:00", what: "Noodle-cutting demonstrations at the counter" },
      { time: "23:00", what: "Last bowl" },
    ],
    goodToKnow: [
      "Half price applies to the first 100 bowls of any ramen, in store only, on 18 December.",
      "Vegetarian ramen is available; the kitchen can adjust richness and noodle firmness.",
      "The counter has twelve seats; the virtual queue holds your place while you sit elsewhere in the terminal.",
    ],
    image: img("ramen-opening"),
    related: ["winter-table", "chaat-workshop", "night-market"],
  },
  {
    id: 3,
    slug: "live-music",
    title: "Soul Under the Skylight",
    kicker: "Thursdays · Live music series",
    categories: ["Live music", "Weekend"],
    start: "2027-01-07",
    end: "2027-04-29",
    time: "19:30 – 22:30",
    location: "Mezzanine bridge · Level 2",
    price: "Free with any same-day receipt",
    summary:
      "Every Thursday from January, the mezzanine bridge becomes a stage for soul, jazz and indie artists from the region. Free with any same-day receipt from the terminal.",
    body: [
      "Soul Under the Skylight is a sixteen-week season of live music on the mezzanine bridge, the six-metre-wide timber platform that spans the concourse. The series is programmed with independent artists from the city and the region — soul singers, jazz trios, indie songwriters — and runs every Thursday evening from 7 January to 29 April 2027.",
      "Entry is free with any same-day receipt from any outlet in the terminal, which is a deliberately loose arrangement: buy a coffee, keep the slip, and the concert is yours. The bridge holds a hundred and forty people seated on the long oak benches, with standing room along the balustrade and the stairs, and the sound is mixed at a level you can talk over.",
      "Doors are at 19:00 with the first set at 19:30 and a second at 21:00. The full line-up is published at the start of each month on the concierge desk and on the What's On page; the first month includes the Navapura Jazz Trio, singer-songwriter Aarti Menon, and the five-piece Hindi soul band Baithak.",
    ],
    schedule: [
      { time: "19:00", what: "Doors · the bridge bar opens" },
      { time: "19:30", what: "First set (60 minutes)" },
      { time: "20:30", what: "Interval · the bridge bar and the mezzanine outlets stay open" },
      { time: "21:00", what: "Second set (60 minutes)" },
      { time: "22:30", what: "Close" },
    ],
    goodToKnow: [
      "Show any same-day receipt from any terminal outlet at the stairs to the bridge.",
      "Seating on the bridge is unreserved and first-come; the acoustic zone on the concourse below is step-free.",
      "The series pauses on 14 January for a private event and resumes on 21 January.",
    ],
    image: img("live-music"),
    related: ["winter-table", "night-market", "coffee-week"],
  },
  {
    id: 4,
    slug: "chaat-workshop",
    title: "The Chaat Workshop",
    kicker: "Haldiram's × Bikanervala",
    categories: ["Workshop"],
    start: "2027-01-09",
    end: "2027-01-09",
    time: "11:00 – 13:30",
    location: "Demo kitchen · East hall, Level 1",
    price: "₹499 per person · Includes lunch",
    summary:
      "Two of the terminal's most storied chaat houses teach their bhel, papri and raj kachori in a hands-on session, then sit down to eat what the class has made.",
    body: [
      "The chaat workshop is a two-and-a-half-hour hands-on session led by the chefs from Haldiram's and Bikanervala, two of the brands that built the chaat tradition in north India and now sit four units apart on the ground floor of the terminal. It is the first in a monthly series that will move between the terminal's kitchens over the year.",
      "The class is limited to twenty-four people at six workstations in the east hall demo kitchen. You will make three things: a bhel puri, a papri chaat and a raj kachori, learning the chutneys — tamarind, coriander, garlic — and the order in which they go together, which is most of the secret. The chefs will talk about where each dish comes from and why the papri has to go in last.",
      "The workshop ends with lunch, which is what you have made, eaten together at the long table with the chefs. You leave with a printed recipe card, a small pot of each chutney and, if the class has gone well, a reasonable bhel. Tickets are ₹499 per person and include everything.",
    ],
    schedule: [
      { time: "10:45", what: "Arrival · chai and snacks at the demo kitchen" },
      { time: "11:00", what: "Introduction to chaat — the five elements" },
      { time: "11:20", what: "Hands-on: bhel puri, papri chaat, raj kachori" },
      { time: "12:45", what: "Lunch — the class eats what it has made" },
      { time: "13:30", what: "Recipe cards, chutneys and goodbye" },
    ],
    goodToKnow: [
      "Suitable for ages 12 and up; under-16s must be accompanied by a paying adult.",
      "The workshop is fully vegetarian; gluten-free and Jain adaptations are available on request at booking.",
      "Aprons, equipment and ingredients are provided. Wear closed shoes.",
      "Booking is at the concierge desk or through the What's On page; tickets are non-refundable within 48 hours.",
    ],
    image: img("chaat-workshop"),
    related: ["kids-saturday", "winter-table", "coffee-week"],
  },
  {
    id: 5,
    slug: "coffee-week",
    title: "Coffee Week",
    kicker: "Seven roasters · Seven days",
    categories: ["Festival", "Offer"],
    start: "2027-01-25",
    end: "2027-01-31",
    time: "08:00 – 22:00",
    location: "Coffee Row · North mezzanine, Level 2",
    price: "Free entry · Tastings from ₹150",
    summary:
      "The terminal's coffee bars — Starbucks, Costa, Blue Tokai, Third Wave, Barista and Chaayos with a chai twist — take over the north mezzanine for a week of tastings, cuppings and a pour-over league.",
    body: [
      "Coffee Week brings together every coffee bar in the terminal for seven days at the end of January. The north mezzanine, already the most caffeinated corridor in the building, becomes Coffee Row: a cupping table, a slow bar with a rotating single-origin list, latte art throwdowns and a series of talks on roasting, brewing and the farms that grow what the terminal drinks.",
      "Each day has a lead. Monday is Starbucks on the history of the espresso bar; Tuesday, Blue Tokai on Indian single-origin farms and a cupping of their Araku and Coorg lots; Wednesday, Third Wave on roast levels and the pour-over; Thursday, Costa on milk texturing; Friday, Barista on the moka pot and the home brew; Saturday, Chaayos on chai and the case for tea; and Sunday, a barista throwdown on the mezzanine bridge with all seven bars competing.",
      "Tastings are from ₹150 and the cuppings are free but limited to twenty people — sign up on the day at the cupping table. Coffee Week also runs a passport: a card stamped at each of the seven bars, with a complimentary bag of beans from the roaster of your choice when all seven are filled.",
    ],
    schedule: [
      { time: "08:00", what: "Coffee Row opens · the slow bar pours the first single origin of the day" },
      { time: "11:00", what: "Daily cupping on the mezzanine · 20 places, sign up on the day" },
      { time: "15:00", what: "Talks and demonstrations with the lead bar of the day (45 minutes)" },
      { time: "18:00", what: "Evening tasting flight · three coffees, three bars, ₹450" },
      { time: "22:00", what: "Coffee Row closes" },
    ],
    goodToKnow: [
      "The passport is free from any of the seven bars and runs all week.",
      "Decaf and non-coffee options are available at every tasting.",
      "The Sunday throwdown on the bridge is standing-room only and starts at 15:00.",
    ],
    image: img("coffee-week"),
    related: ["live-music", "chaat-workshop", "winter-table"],
  },
  {
    id: 6,
    slug: "kids-saturday",
    title: "Little Chefs Saturday",
    kicker: "Every Saturday · Ages 6–12",
    categories: ["Workshop", "Weekend"],
    start: "2027-01-09",
    end: "2027-03-27",
    time: "10:00 – 12:00",
    location: "Demo kitchen · East hall, Level 1",
    price: "₹299 per child · Accompanying adult free",
    summary:
      "A two-hour Saturday morning class for children aged six to twelve: one simple dish, one thing learned, and lunch that the children have made themselves.",
    body: [
      "Little Chefs Saturday is a weekly cooking class for children aged six to twelve, held in the east hall demo kitchen every Saturday morning from 9 January. Each week the class makes one dish from start to finish — a pizza, a momo, a wrap, a cupcake, a dosa — with a different outlet's chef leading and a menu designed to be finished, eaten and cleaned up in two hours.",
      "The class is limited to sixteen children with two instructors and at least one accompanying adult for every four children. The idea is not to produce junior chefs but to let children make something real, with their own hands, and then sit down and eat it. Along the way they learn to read a recipe, to use a knife safely, to wash up and to try something they have not tried before.",
      "Tickets are ₹299 per child, which includes all ingredients, an apron to borrow and lunch. Adults are free and there is coffee. The schedule for each month is published on the What's On page; the January programme is pizza with Pizza Hut, momos with Wow! Momo, cupcakes with Theobroma and a dosa with Saravana Bhavan.",
    ],
    schedule: [
      { time: "09:45", what: "Arrival · aprons and handwashing" },
      { time: "10:00", what: "Introduction to the dish and the ingredients" },
      { time: "10:15", what: "Cooking — every child makes their own portion" },
      { time: "11:15", what: "The table is laid and the class eats together" },
      { time: "11:45", what: "Clean-up and certificates" },
      { time: "12:00", what: "Home" },
    ],
    goodToKnow: [
      "Ages 6–12; children under 8 must have an adult with them in the kitchen.",
      "Allergies must be declared at booking; the kitchen can adapt most dishes.",
      "Vegetarian by default; eggless options available.",
      "Booking closes at 18:00 on the Friday before each class.",
    ],
    image: img("kids-saturday"),
    related: ["chaat-workshop", "night-market", "winter-table"],
  },
  {
    id: 7,
    slug: "night-market",
    title: "Night Market",
    kicker: "Last Friday of the month",
    categories: ["Weekend", "Seasonal"],
    start: "2027-01-29",
    end: "2027-06-25",
    time: "18:00 – 23:30",
    location: "West plaza and concourse",
    price: "Free entry",
    summary:
      "On the last Friday of every month the west plaza fills with stalls from the terminal's kitchens, guest vendors from across the region, and a bar under the canopy until half past eleven.",
    body: [
      "Night Market takes the terminal outside. On the last Friday of each month from January to June, the west plaza — the paved forecourt between the boulevard and the glass façade — fills with forty stalls: a mix of the terminal's own outlets cooking things they do not normally cook, and guest vendors invited from the city and the region, each selected by the terminal's food team.",
      "Inside, the concourse stays open late with the long tables given over to the market, and the cantilevered canopy becomes a bar with a short list of beer, wine and non-alcoholic drinks brewed and blended for the evening. There is music on the plaza steps from eighteen-hundred, and the east hall is kept quiet as a seating and family room for anyone who needs it.",
      "The market runs from 18:00 to 23:30. Stalls change every month; the line-up is published two weeks ahead on the What's On page. Entry is free and the plaza is step-free from the boulevard, with the west entrance and all concourse facilities open throughout.",
    ],
    schedule: [
      { time: "18:00", what: "Stalls open on the west plaza" },
      { time: "19:00", what: "Live sets on the plaza steps, every hour until 22:00" },
      { time: "19:30", what: "The canopy bar opens" },
      { time: "22:30", what: "Last orders at the bar and the stalls" },
      { time: "23:30", what: "Close" },
    ],
    goodToKnow: [
      "The plaza is outdoors; bring a layer in January and February.",
      "Card and UPI payments are accepted at every stall; some stalls also take cash.",
      "The east hall is designated a quiet, alcohol-free seating area for the whole evening.",
      "The market dates for the season are 29 January, 26 February, 26 March, 30 April, 28 May and 25 June.",
    ],
    image: img("night-market"),
    related: ["live-music", "winter-table", "coffee-week"],
  },
];

export const EVENT_BY_SLUG = new Map(EVENTS.map((e) => [e.slug, e]));

export function getEvent(slug: string): TerminalEvent | undefined {
  return EVENT_BY_SLUG.get(slug);
}

export const EVENT_CATEGORIES: TerminalEvent["categories"][number][] = [
  "Festival",
  "Opening",
  "Live music",
  "Workshop",
  "Seasonal",
  "Weekend",
  "Offer",
];

export function relatedEvents(event: TerminalEvent): TerminalEvent[] {
  const list = event.related.map((s) => EVENT_BY_SLUG.get(s)).filter((e): e is TerminalEvent => Boolean(e));
  if (list.length >= 3) return list.slice(0, 3);
  for (const e of EVENTS) {
    if (list.length >= 3) break;
    if (e.slug !== event.slug && !list.includes(e) && e.categories.some((c) => event.categories.includes(c))) list.push(e);
  }
  return list;
}
