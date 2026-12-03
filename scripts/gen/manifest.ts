// Image asset manifest for TERMINAL 40.
// Each entry is generated with the z-ai image API and stored as
// terminal-40-assets/originals/<id>.png, then processed into public/images.

export type AssetSpec = {
  id: string;
  size: "1024x1024" | "768x1344" | "864x1152" | "1344x768" | "1152x864"
  prompt: string;
};

const BUILDING =
  "a contemporary food terminal pavilion with a long, low horizontal volume, a board-marked concrete plinth, a monumental glass curtain wall with slender black steel mullions, a cantilevered steel-and-timber entrance canopy, rhythmic vertical timber fins along the facade, and a continuous linear glass skylight along the roof ridge";

const CONCOURSE =
  "the spacious double-height central concourse of a contemporary food terminal, with a timber-slat ceiling and a continuous linear skylight flooding the space with daylight, restaurant storefronts with floor-to-ceiling glass and blank charcoal fascia panels on both sides, a terrazzo floor, long shared oak tables and benches, large planters, and a mezzanine level with glass balustrades overlooking the concourse";

const PHOTO =
  "Photorealistic architectural photography, cinematic composition, natural reflections and soft shadows, ultra-detailed materials, 35mm full-frame look, no text, no lettering, no signs, no logos, no watermark";

const LIFE = (s: string) =>
  `Candid lifestyle photography, ${s}, realistic skin tones, natural light, shallow depth of field, editorial colour grade, no text, no signs, no logos`;

const FOOD = (s: string) =>
  `Professional food photography, ${s}, styled, directional window light, shallow depth of field, realistic textures, natural steam, editorial, muted warm background, no text, no logos`;

const SPACE = (s: string) =>
  `Interior of ${s} inside a contemporary food hall, floor-to-ceiling glass storefront, blank charcoal fascia panel, timber-slat ceiling, terrazzo floor, warm pendant lights, staff working, guests ordering, shallow depth of field, photorealistic, no text, no lettering, no signs, no logos`;

const EVENT = (s: string) =>
  `Candid event photography, ${s}, realistic, warm light, shallow depth of field, no text, no signs, no logos`;

export const architecture: AssetSpec[] = [
  {
    id: "arch/hero-exterior",
    size: "1344x768",
    prompt: `Blue-hour exterior of ${BUILDING}, three-quarter wide-angle view from pedestrian eye level across a landscaped plaza with young trees, long benches and warm low bollard lights, people walking toward the entrance, warm golden interior glow visible through the glass, deep blue dusk sky with generous empty sky in the upper half, wet paving reflections. ${PHOTO}`,
  },
  {
    id: "arch/enter-approach",
    size: "1344x768",
    prompt: `Eye-level view walking along the landscaped pedestrian plaza of ${BUILDING} straight toward the glass entrance pavilion at dusk, path of pale concrete pavers, low planters, the cantilevered canopy ahead, warm light glowing from inside, a few people strolling, soft dusk sky. ${PHOTO}`,
  },
  {
    id: "arch/enter-canopy",
    size: "1344x768",
    prompt: `Standing under the cantilevered steel-and-timber entrance canopy of ${BUILDING}, looking directly at the full-height glass entrance doors, reflections of the plaza in the glass, warm interior light spilling out onto the paving, dusk. ${PHOTO}`,
  },
  {
    id: "arch/enter-threshold",
    size: "1344x768",
    prompt: `View from the open glass entrance doors of a food terminal, at the threshold, looking into ${CONCOURSE}, daylight from the skylight ahead, people seated at long tables, glass storefronts lining both sides. ${PHOTO}`,
  },
  {
    id: "arch/interior-concourse",
    size: "1344x768",
    prompt: `Wide interior view of ${CONCOURSE}, people dining and walking, natural daylight, warm indirect lighting. ${PHOTO}`,
  },
  {
    id: "arch/interior-mezzanine",
    size: "1344x768",
    prompt: `View from the mezzanine level of a contemporary food terminal overlooking the double-height concourse through a frameless glass balustrade, linear skylight above, storefronts below, long oak tables, people dining. ${PHOTO}`,
  },
  {
    id: "arch/interior-evening",
    size: "1344x768",
    prompt: `Evening interior of ${CONCOURSE}, deep blue dusk visible through the end glass wall, warm pendant and indirect lighting, busy but calm, people sharing food. ${PHOTO}`,
  },
  {
    id: "arch/exterior-day",
    size: "1344x768",
    prompt: `Daytime exterior of ${BUILDING} seen from across the landscaped plaza, clear morning light, long shadows, cyclists and pedestrians, planting. ${PHOTO}`,
  },
  {
    id: "arch/skylight-detail",
    size: "1024x1024",
    prompt: `Looking straight up at the linear glass skylight and timber-slat ceiling of a contemporary food hall, steel ribs, soft daylight, glass balustrades of a mezzanine at the edges. ${PHOTO}`,
  },
  {
    id: "arch/model-scale",
    size: "1344x768",
    prompt: `A finely detailed physical architectural scale model of ${BUILDING} displayed on a white plinth in a bright studio, white basswood and cardboard walls, clear acrylic glass, miniature trees and tiny figures, cutaway showing two levels with tiny restaurant units and a central concourse, soft studio lighting, shallow depth of field, photographed with a macro lens, no text`,
  },
  {
    id: "arch/leasing-canvas",
    size: "1344x768",
    prompt: `Wide cinematic view of an empty, beautifully finished vacant restaurant unit inside a contemporary food terminal: polished concrete floor, full-height glass storefront open to a bright concourse, blank charcoal fascia, exposed services under a timber slat ceiling, track lighting, morning sunlight streaming across the floor, a single oak chair in the middle, no people. ${PHOTO}`,
  },
  {
    id: "arch/leasing-unit-a",
    size: "1344x768",
    prompt: `Empty ground-floor restaurant shell with a wide glass storefront inside a contemporary food hall, brushed stainless steel ductwork and electrical conduits on the ceiling, terrazzo floor, warm daylight, blank fascia, no people. ${PHOTO}`,
  },
  {
    id: "arch/leasing-unit-b",
    size: "1344x768",
    prompt: `Empty upper-level restaurant unit with a view over a double-height food hall concourse through frameless glass, fresh white walls, polished concrete floor, track lighting, warm afternoon light, no people. ${PHOTO}`,
  },
  {
    id: "arch/leasing-unit-c",
    size: "1024x1024",
    prompt: `Corner restaurant unit with two full-height glass sides at the end of a food hall concourse, empty, light oak floor, charcoal ceiling with linear lighting, dusk light, no people. ${PHOTO}`,
  },
  {
    id: "arch/site-aerial",
    size: "1344x768",
    prompt: `Aerial architectural rendering at dusk of a long, low food terminal pavilion with a glowing linear skylight ridge, a landscaped plaza with paths and trees in front, a drop-off loop and a parking grove to the side, a covered walkway leading to a metro station, city lights in the distance. ${PHOTO}`,
  },
  {
    id: "arch/entrance-night",
    size: "1344x768",
    prompt: `Night exterior of the glass entrance pavilion of a contemporary food terminal, warm light glowing through the curtain wall, people gathered under the cantilevered canopy, light trails of cars, deep night sky. ${PHOTO}`,
  },
  {
    id: "arch/facade-rhythm",
    size: "1344x768",
    prompt: `Close telephoto detail of the facade rhythm of a contemporary food terminal: vertical timber fins against dark steel and glass, soft daylight, strong shadows. ${PHOTO}`,
  },
  {
    id: "arch/leasing-unit-d",
    size: "1344x768",
    prompt: `A small empty kiosk island in the middle of a contemporary food hall concourse, six by four metres, charcoal base and blank fascia, terrazzo floor around it, long oak tables, linear skylight above, no people. ${PHOTO}`,
  },
  {
    id: "arch/leasing-unit-e",
    size: "1344x768",
    prompt: `Empty upper-level restaurant unit next to a glass balustrade overlooking a double-height concourse, brushed steel grease duct and cable trays exposed on a charcoal ceiling, screed floor, a wide blank charcoal fascia at the storefront, late afternoon sun raking across the floor, no people. ${PHOTO}`,
  },
];

export const lifestyle: AssetSpec[] = [
  { id: "life/friends-table", size: "1344x768", prompt: LIFE("a group of five friends around a long shared oak table in a bright contemporary food hall with timber ceilings and skylights, sharing many dishes from different cuisines, laughing, natural daylight") },
  { id: "life/family", size: "1024x1024", prompt: LIFE("a family with two young children enjoying ice cream cones at a counter beside a full-height glass facade in a contemporary food hall, warm afternoon light") },
  { id: "life/live-music", size: "1344x768", prompt: LIFE("a live jazz trio performing on a small stage under a linear skylight in a contemporary food hall, people at tables listening with drinks, warm evening light") },
  { id: "life/workshop", size: "1344x768", prompt: LIFE("a culinary workshop in a contemporary food hall, six people at a long counter learning to fold dumplings from a chef, flour, bamboo steamers, natural light") },
  { id: "life/couple-coffee", size: "768x1344", prompt: LIFE("two people holding flat whites standing by a full-height glass wall at golden hour, a contemporary concourse with a timber ceiling behind them, soft rim light") },
  { id: "life/evening-gather", size: "1344x768", prompt: LIFE("colleagues gathering with plates and craft sodas on a mezzanine terrace overlooking a food hall concourse at dusk, warm lights") },
];

export const gallery: AssetSpec[] = [
  { id: "gallery/burgers", size: "864x1152", prompt: FOOD("a towering smashed beef burger with melted cheese, crisp lettuce and a toasted sesame bun on a stoneware plate, hand-cut fries, dark slate and warm concrete backdrop, steam") },
  { id: "gallery/pizza", size: "864x1152", prompt: FOOD("a wood-fired margherita pizza being lifted by hand, bubbling mozzarella, basil leaves, char-spotted crust, marble counter, flour dust in the air") },
  { id: "gallery/coffee", size: "864x1152", prompt: FOOD("a barista pouring latte art into a ceramic cup on an oak counter, espresso machine steam, a row of single-origin beans in glass jars") },
  { id: "gallery/asian", size: "864x1152", prompt: FOOD("a steaming bowl of tonkotsu ramen with chashu pork, soft egg, scallions and nori, chopsticks lifting noodles, black ceramic bowl, dark wood counter") },
  { id: "gallery/indian", size: "864x1152", prompt: FOOD("a thali platter with butter chicken, dal, naan, rice, pickles and chutneys in individual steel bowls on a steel tray, warm light, rich colour") },
  { id: "gallery/dessert", size: "864x1152", prompt: FOOD("a slice of layered chocolate cake with a quenelle of cream and cocoa dust on a matte ceramic plate, a fork, soft shadow") },
  { id: "gallery/sandwiches", size: "864x1152", prompt: FOOD("a pressed panini cut in half showing melted cheese and roasted vegetables, on butcher paper with a side salad, oak table") },
  { id: "gallery/mexican", size: "864x1152", prompt: FOOD("three tacos in corn tortillas with grilled meat, onion, cilantro and lime wedges on parchment, a hand squeezing lime, smoky atmosphere") },
];

export const events: AssetSpec[] = [
  { id: "events/winter-festival", size: "1344x768", prompt: EVENT("a winter food festival inside a contemporary food hall at night, market stalls with warm string lights, pine wreaths, people in coats holding warm drinks, timber ceilings") },
  { id: "events/live-music", size: "1344x768", prompt: EVENT("a soul singer with a microphone on a small stage in a contemporary food hall, a crowd seated at long tables with drinks, warm amber stage light") },
  { id: "events/ramen-opening", size: "1344x768", prompt: EVENT("the opening night of a Japanese ramen bar inside a contemporary food hall, chefs in clean uniforms serving steaming bowls along a long oak counter, guests waiting in line, warm light") },
  { id: "events/chaat-workshop", size: "1344x768", prompt: EVENT("a chaat-making workshop, participants' hands assembling papdi chaat with yogurt, chutneys and sev in steel bowls on a long counter, bright daylight") },
  { id: "events/coffee-week", size: "1344x768", prompt: EVENT("a latte art throwdown, four baristas pouring milk into cups on a long marble counter, a small crowd watching, warm light") },
  { id: "events/kids-saturday", size: "1344x768", prompt: EVENT("children decorating cupcakes at a low wooden table in a bright contemporary food hall, a chef helping, parents watching, daylight") },
  { id: "events/night-market", size: "1344x768", prompt: EVENT("a weekend night market inside a contemporary concourse, stalls under skylights, warm lighting, people browsing skewers and dumplings") },
];

type OutletMedia = { slug: string; dish: string; space: string };

const outlets: OutletMedia[] = [
  { slug: "subway", dish: "an Italian-style sub sandwich cut diagonally showing layers of salami, ham, lettuce, tomato and cheese in a crusty bread roll, on butcher paper with a side of cookies, oak table", space: "a long sandwich assembly counter with glass-guarded stainless trays of fresh vegetables and a bread oven" },
  { slug: "kfc", dish: "a serving of crispy fried chicken pieces with golden crunchy coating, fries and coleslaw in a kraft tray, steam rising, dark slate", space: "a fried chicken counter with menu boards as blank dark panels, holding cabinets, staff in red-accented uniforms" },
  { slug: "dominos", dish: "a hand-tossed pizza with melted mozzarella, peppers, onions and olives in a plain cardboard box, a hand pulling a slice with a long cheese pull, warm light", space: "a pizza kitchen behind glass with a dough-stretching station and a glowing conveyor oven" },
  { slug: "pizza-hut", dish: "a pan pizza with a thick golden crust loaded with cheese and herbs in a cast-iron pan, a hand lifting a slice, rustic oak table", space: "a casual dine-in corner with red booth seating and a pizza pass with cast-iron pans" },
  { slug: "mcdonalds", dish: "a classic cheeseburger with a soft sesame bun, beef patty, pickles and onion beside golden fries on a tray, a paper cup of cola with condensation, clean bright light", space: "a busy counter with blank dark digital menu screens, a pick-up shelf with trays, brass and charcoal finishes" },
  { slug: "burger-king", dish: "a flame-grilled burger with lettuce, tomato, onion, pickles and mayo, an open sesame bun, on a matte black plate, dark moody light", space: "a flame-grill station with open flames behind glass and a long ordering counter" },
  { slug: "starbucks", dish: "a flat white with rosetta latte art in a ceramic cup beside a butter croissant on a marble counter, an espresso machine in the background, soft morning light", space: "a long oak espresso bar with a brass espresso machine, glass jars of beans and a pastry case" },
  { slug: "costa-coffee", dish: "a cortado in a small glass cup with layered espresso and milk on an oak counter, a slice of banana bread, warm cafe light", space: "a compact coffee bar with a split-level counter and cozy armchairs" },
  { slug: "taco-bell", dish: "crunchy tacos in yellow corn shells with seasoned beef, lettuce and cheddar, beside a loaded nachos tray with melted cheese, jalapenos and salsa, bright festive light", space: "a bold counter with magenta and yellow accent tiles and a nacho station" },
  { slug: "popeyes", dish: "a crispy fried chicken sandwich with pickles and spicy mayo on a brioche bun, cajun fries, a hand holding the sandwich, steam", space: "a counter with warm orange accent tiles, a fried chicken cabinet and a queue line" },
  { slug: "wendys", dish: "a square-edged beef patty cheeseburger with the patty corners sticking out of a round bun, lettuce, tomato and mayo, beside a chocolate frozen dessert in a cup, bright daylight", space: "a clean counter with red accent lighting, a frozen dessert machine and a burger pass" },
  { slug: "dunkin", dish: "a pink-glazed donut with sprinkles and a Boston cream donut beside a plain paper cup of coffee, bright morning light, playful", space: "a bright donut display wall with glazed donuts in rows, pink and orange accents, coffee dispensers" },
  { slug: "tim-hortons", dish: "a box of assorted bite-sized donut holes with various glazes beside a rolled-up fruit bagel, cozy warm light", space: "a warm cafe counter with a donut case, a soup station, dark timber and brass finishes" },
  { slug: "krispy-kreme", dish: "a row of glossy glazed donuts on a wire rack, one being dipped in glaze, warm bakery light, shine", space: "a glazing waterfall machine behind glass with donuts travelling on a conveyor, white tiles" },
  { slug: "baskin-robbins", dish: "three scoops of colourful ice cream, mint chip, strawberry and chocolate, in a sugar waffle cone held up against a bright pastel background", space: "a pastel ice cream parlour counter with a row of flavour tubs behind glass, pink accents, waffle cone station" },
  { slug: "haagen-dazs", dish: "a small elegant tub of Belgian chocolate ice cream with a scoop being lifted, dark chocolate curls, a vanilla pod, luxurious dark backdrop", space: "a small luxurious ice cream counter with dark wood, burgundy velvet and a tasting tray of miniature tubs" },
  { slug: "belgian-waffle-co", dish: "a golden liege waffle with pearl sugar topped with whipped cream, strawberries and maple syrup on a cast-iron plate", space: "a waffle station with liege waffles on a cooling rack, a topping bar with strawberries and cream, cast-iron plates" },
  { slug: "barista", dish: "a strong filter coffee in a south-Indian-style steel tumbler beside a croissant on a wooden tray, warm morning light", space: "an Indian cafe chain counter with an espresso machine, a display of sandwiches, cane furniture" },
  { slug: "chaayos", dish: "a kulhad clay cup of masala chai with ginger and cardamom pods beside a bun maska, steam rising, warm amber light", space: "a tea counter with glass jars of tea leaves and spices, stacked clay cups, copper kettles" },
  { slug: "chai-point", dish: "a cutting chai in a small glass with steamed milk being poured, beside a plate of masala peanuts, cafe table", space: "a modern minimal chai counter with steel urns and a box of chai snacks, an office crowd queue" },
  { slug: "haldirams", dish: "a raj kachori, a crisp semolina shell filled with yogurt, chutneys and sev, beside a plate of bhel puri, bright chaat counter light", space: "a bright sweets and chaat counter with trays of laddoos and jalebi, a chaat station, steel display cases" },
  { slug: "bikanervala", dish: "a plate of chole bhature with fluffy fried bhaturas, pickled onions and a lassi in a steel glass, warm north-Indian restaurant light", space: "a large family restaurant counter with a mithai display, a live chaat station, warm traditional Indian detail" },
  { slug: "wow-momo", dish: "a bamboo steamer of steamed momo dumplings with a fiery red chutney and a mayonnaise dip, steam rising, dark slate", space: "a compact momo counter with stacked bamboo steamers and a momo-making station behind glass" },
  { slug: "wow-china", dish: "a wok-tossed hakka noodle bowl with vegetables and chilli chicken in a black bowl, chopsticks lifting the noodles, smoky light", space: "an Asian noodle counter with woks behind glass, a sauce station, warm lantern-style lights" },
  { slug: "rolls-mania", dish: "a kathi roll, a flaky paratha wrapped around spiced chicken and onions, wrapped in paper and cut in half to show the filling, tangy sauce", space: "a kathi roll counter with a paratha griddle and a rolling station, dark blank panels" },
  { slug: "theobroma", dish: "a rich chocolate brownie cube with a crackled top beside a red velvet cupcake with cream cheese frosting on a cake stand, bakery light", space: "a bakery-patisserie counter with glass cases of cakes, brownies and breads, a coffee machine" },
  { slug: "third-wave-coffee", dish: "a glass of cold brew coffee with ice and milk swirling, beside an almond croissant, bright minimal cafe, marble", space: "a specialty coffee bar with pour-over stations, a roasting sample display, concrete and oak finishes, baristas in aprons" },
  { slug: "blue-tokai", dish: "a pour-over coffee setup, a ceramic dripper with a kettle pouring in a slow spiral, single-origin beans in a small dish, window light", space: "a calm specialty coffee bar with a slow bar, burlap sacks of beans, soft daylight through a big glass window" },
  { slug: "california-burrito", dish: "a burrito bowl with cilantro-lime rice, black beans, grilled chicken, corn salsa, guacamole and sour cream in a steel bowl, bright fresh", space: "a fresh-Mexican assembly line with steel trays of salsas and guacamole made to order, bright tile" },
  { slug: "sbarro", dish: "a large New York-style pepperoni pizza slice being folded by hand, crisp edges, mozzarella, a paper plate, casual", space: "a pizza counter with whole pizzas behind glass and a slice station, red-and-white tile" },
  { slug: "sagar-ratna", dish: "a masala dosa rolled around a potato filling with sambar and coconut chutney in steel bowls on a banana leaf, bright south-Indian light", space: "a south-Indian family restaurant with a dosa pass, steel trays, banana leaves, warm wood" },
  { slug: "saravana-bhavan", dish: "a crisp golden ghee roast dosa with three chutneys and sambar on a steel tray, filter coffee in a steel tumbler, warm light", space: "a bright south-Indian restaurant entrance with a filter coffee counter and a queue, brass lamps" },
  { slug: "moti-mahal", dish: "butter chicken in a steel handi with a cream drizzle, naan breads in a basket, dal makhani, tandoori chicken, rich north-Indian restaurant light", space: "an upscale north-Indian restaurant with a tandoor visible behind glass, deep red booths, brass table settings" },
  { slug: "biryani-blues", dish: "a plate of dum-cooked chicken biryani being revealed from under a lid, steam, saffron rice, fried onions, mirchi ka salan and raita", space: "a casual biryani counter with stacked handi pots and a saffron-and-blue tile pattern" },
  { slug: "nandos", dish: "a flame-grilled peri-peri chicken quarter with char marks, a spicy sauce drizzle, chargrilled corn and spicy rice, terracotta plate", space: "a flame-grill pass with chicken on the grill, hand-painted patterned tiles, terracotta pots with plants" },
  { slug: "kizuna-ramen", dish: "a shoyu ramen with thin noodles, chashu, a soft egg, nori and scallions, chopsticks lifting noodles, steam, dark wood counter, warm lantern light", space: "a Japanese ramen bar with a long oak counter, plain noren curtains, steam from stock pots, warm paper lanterns" },
  { slug: "hanok-kitchen", dish: "a sizzling stone bowl of bibimbap with gochujang, a fried egg, seasoned vegetables and beef, banchan side dishes, Korean oak table", space: "a Korean kitchen with a grill pass, wooden benches, steel banchan trays, warm light" },
  { slug: "zeitoun", dish: "a mixed grill platter with chicken shawarma, lamb kofta, warm pita, hummus, tabbouleh and pickles, charcoal grill smoke, olive oil drizzle", space: "a Mediterranean grill with a vertical shawarma spit, charcoal glow, a white stone counter, an olive tree in a planter" },
  { slug: "pitika", dish: "an Assamese thali on a bell-metal plate, aloo pitika mashed potato with mustard oil, sour fish curry, rice, dal, green chutney, lime", space: "an Assamese kitchen with bell-metal serveware on display, bamboo and cane detail, a rice station" },
  { slug: "leaf-ladle", dish: "a bright salad bowl with quinoa, roasted pumpkin, avocado, edamame, pomegranate and seeds in a ceramic bowl with tahini dressing, a mint lemonade, clean daylight", space: "a bright salad bar with greens in steel bowls, a juice station, light oak and white tile, plants" },
];

export const outletAssets: AssetSpec[] = outlets.flatMap((o) => [
  { id: `outlets/${o.slug}-dish`, size: "1344x768", prompt: FOOD(o.dish) },
  { id: `outlets/${o.slug}-space`, size: "1152x864", prompt: SPACE(o.space) },
]);

export const assets: AssetSpec[] = [...architecture, ...lifestyle, ...gallery, ...events, ...outletAssets];
