import { destinations, type Destination } from "./destinations";

export interface Photo {
  image: string;
  caption: string;
}

export interface ItineraryDay {
  days: string;
  title: string;
  text: string;
}

export interface Departure {
  /** ISO date of the departure, YYYY-MM-DD. */
  start: string;
  price: number;
  seatsLeft: number;
}

export const TOUR_TYPES = ["Beach", "City", "Culture", "Adventure", "Luxury"] as const;
export type TourType = (typeof TOUR_TYPES)[number];

export interface TourDetails {
  types: TourType[];
  summary: string;
  meals: string;
  included: string[];
  itinerary: ItineraryDay[];
  departures: Departure[];
  hotel: { name: string; stars: number; score: number; note: string; image: string };
  gallery: Photo[];
}

export interface Tour extends Destination, TourDetails {}

const img = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const HOTEL_ROOM = img("1582719478250-c89cae4dc85b", 400);
const HOTEL_POOL = img("1566073771259-6a8506099945", 400);
const RESORT = img("1520250497591-112f2f40a3f4", 400);
const CLIFF_POOL = img("1540541338287-41700207dee6", 400);
const NIGHT_POOL = img("1571896349842-33c89424de2d", 400);
const SNORKEL = img("1544551763-46a013bb70d5");

const details: Record<string, TourDetails> = {
  rome: {
    types: ["City", "Culture"],
    summary:
      "Seven nights in the Eternal City: a skip-the-line visit to the Colosseum and Roman Forum, the Vatican Museums and the Sistine Chapel, a day trip to Venice by high-speed train and a cooking class with a local chef.",
    meals: "Breakfast",
    included: [
      "Return flight and airport transfers",
      "7 nights in a 4★ hotel near Termini",
      "Colosseum and Vatican tickets",
      "Day trip to Venice by train",
      "Guided walking tour in English",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Arrival in Rome", text: "Private transfer to the hotel and an evening walk to the Trevi Fountain and the Pantheon." },
      { days: "Day 2", title: "Ancient Rome", text: "Skip-the-line tour of the Colosseum, the Roman Forum and Palatine Hill with a licensed guide." },
      { days: "Day 3", title: "The Vatican", text: "Vatican Museums, the Sistine Chapel and St. Peter's Basilica, then free time in Prati." },
      { days: "Day 4", title: "Day trip to Venice", text: "High-speed train to Venice, St. Mark's Square and a walk along the Grand Canal." },
      { days: "Days 5–7", title: "Rome your way", text: "Cooking class in Trastevere and free days for shopping, museums or a trip to Tivoli." },
      { days: "Day 8", title: "Departure", text: "Breakfast and private transfer to Fiumicino airport." },
    ],
    departures: [
      { start: "2027-01-12", price: 1190, seatsLeft: 9 },
      { start: "2027-02-03", price: 1290, seatsLeft: 4 },
      { start: "2027-03-15", price: 1350, seatsLeft: 12 },
      { start: "2027-04-08", price: 1420, seatsLeft: 7 },
    ],
    hotel: { name: "Hotel Roma Centrale", stars: 4, score: 9.1, note: "5 min walk to Termini station", image: HOTEL_ROOM },
    gallery: [
      { image: img("1525874684015-58379d421a52"), caption: "Trevi Fountain" },
      { image: img("1531572753322-ad063cecc140"), caption: "St. Peter's Square" },
      { image: img("1514890547357-a9ee288728e0"), caption: "Day trip to Venice" },
    ],
  },
  "phu-quoc": {
    types: ["Beach"],
    summary:
      "Ten nights on Vietnam's pearl island: lazy days on Sao Beach, a ride on the longest sea cable car in the world to Hon Thom, snorkeling around the An Thoi islands and fresh seafood at the night market.",
    meals: "Breakfast and dinner",
    included: [
      "Return flight with a stop in Ho Chi Minh City",
      "10 nights in a 5★ beach resort",
      "Hon Thom cable car tickets",
      "Island hopping boat trip with snorkeling",
      "Breakfast and dinner every day",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Welcome to Phu Quoc", text: "Transfer to the resort, welcome drink and sunset on the beach." },
      { days: "Day 2", title: "Sao Beach", text: "The island's whitest sand and calm turquoise water, lunch at a beach café." },
      { days: "Day 3", title: "Cable car to Hon Thom", text: "Eight kilometres over the sea to a water park and quiet beaches." },
      { days: "Day 5", title: "Island hopping", text: "Boat trip around the An Thoi islands with snorkeling and a seafood lunch on board." },
      { days: "Days 6–10", title: "Free days", text: "Spa, the night market in Duong Dong, a pepper farm or simply the pool." },
      { days: "Day 11", title: "Departure", text: "Transfer to Phu Quoc airport." },
    ],
    departures: [
      { start: "2027-01-08", price: 980, seatsLeft: 6 },
      { start: "2027-01-22", price: 1040, seatsLeft: 10 },
      { start: "2027-02-14", price: 1120, seatsLeft: 3 },
      { start: "2027-03-05", price: 990, seatsLeft: 14 },
    ],
    hotel: { name: "Sao Bay Beach Resort", stars: 5, score: 9.3, note: "Private beach, two pools", image: CLIFF_POOL },
    gallery: [
      { image: img("1505228395891-9a51e7e86bf6"), caption: "Sao Beach from above" },
      { image: img("1590523741831-ab7e8b8f9c7f"), caption: "Palm beaches of the south" },
      { image: SNORKEL, caption: "Snorkeling at An Thoi" },
    ],
  },
  bali: {
    types: ["Beach", "Culture", "Adventure"],
    summary:
      "Ten nights between the jungle and the ocean: the lake temple of Ulun Danu Beratan, the Gates of Heaven at Lempuyang, the Tegallalang rice terraces in Ubud and sunsets over the cliffs of Uluwatu.",
    meals: "Breakfast",
    included: [
      "Return flight to Denpasar",
      "4 nights in Ubud and 6 nights in Uluwatu",
      "Private driver for three excursion days",
      "Temple entrance fees",
      "Balinese cooking class",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Arrival in Bali", text: "Transfer to a villa in Ubud surrounded by rice fields." },
      { days: "Day 2", title: "Ubud", text: "Tegallalang rice terraces, the Monkey Forest and the Ubud art market." },
      { days: "Day 3", title: "Temples of the north", text: "Ulun Danu Beratan on the lake and the waterfalls of Munduk." },
      { days: "Day 4", title: "Gates of Heaven", text: "Early start to Lempuyang temple with a view of Mount Agung." },
      { days: "Days 5–10", title: "Uluwatu", text: "Cliff-top hotel, surf lessons, the Kecak fire dance and Tanah Lot at sunset." },
      { days: "Day 11", title: "Departure", text: "Transfer to Denpasar airport." },
    ],
    departures: [
      { start: "2027-01-15", price: 1140, seatsLeft: 8 },
      { start: "2027-02-10", price: 1180, seatsLeft: 5 },
      { start: "2027-03-20", price: 1210, seatsLeft: 11 },
      { start: "2027-04-12", price: 1260, seatsLeft: 9 },
    ],
    hotel: { name: "Alas Ubud Villas", stars: 4, score: 9.4, note: "Villas with a private pool", image: RESORT },
    gallery: [
      { image: img("1537953773345-d172ccf13cf1"), caption: "Gates of Heaven, Lempuyang" },
      { image: img("1555400038-63f5ba517a47"), caption: "Rice terraces of Ubud" },
      { image: img("1518548419970-58e3b4079ab2"), caption: "Tanah Lot at sunset" },
    ],
  },
  cappadocia: {
    types: ["Adventure", "Culture", "City"],
    summary:
      "Five nights in Turkey: two days in Istanbul with the Blue Mosque and a Bosphorus cruise, then Cappadocia with a sunrise balloon flight, a night in a cave hotel and the underground city of Derinkuyu.",
    meals: "Breakfast",
    included: [
      "Return flight and domestic flight to Kayseri",
      "2 nights in Istanbul, 3 nights in a cave hotel",
      "Hot air balloon flight at sunrise",
      "Bosphorus cruise",
      "Guided tour of Göreme and Derinkuyu",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Istanbul", text: "Arrival, Sultanahmet Square, the Blue Mosque and Hagia Sophia." },
      { days: "Day 2", title: "Bosphorus", text: "Grand Bazaar in the morning and a cruise between Europe and Asia." },
      { days: "Day 3", title: "Fly to Cappadocia", text: "Short flight to Kayseri and check-in at a cave hotel in Göreme." },
      { days: "Day 4", title: "Balloon flight", text: "Sunrise over the fairy chimneys, then the Göreme open-air museum." },
      { days: "Day 5", title: "Underground city", text: "Derinkuyu, the Ihlara valley and dinner with a view." },
      { days: "Day 6", title: "Departure", text: "Transfer to Kayseri airport and flight home." },
    ],
    departures: [
      { start: "2027-03-02", price: 690, seatsLeft: 10 },
      { start: "2027-04-06", price: 740, seatsLeft: 6 },
      { start: "2027-05-04", price: 790, seatsLeft: 2 },
      { start: "2027-06-01", price: 820, seatsLeft: 13 },
    ],
    hotel: { name: "Göreme Cave Suites", stars: 4, score: 9.2, note: "Rooms carved into the rock", image: HOTEL_POOL },
    gallery: [
      { image: img("1641128324972-af3212f0f6bd"), caption: "Balloons over Göreme" },
      { image: img("1527838832700-5059252407fa"), caption: "Blue Mosque, Istanbul" },
      { image: img("1589561454226-796a8aa89b05"), caption: "Istanbul from the Bosphorus" },
    ],
  },
  dubai: {
    types: ["City", "Beach", "Luxury"],
    summary:
      "Six nights of skyscrapers, sea and sand: the observation deck of the Burj Khalifa at sunset, a desert safari with dinner under the stars, a day at a Jumeirah beach club and the Dubai Fountain show.",
    meals: "Breakfast",
    included: [
      "Return flight to Dubai",
      "6 nights in a 5★ hotel on Jumeirah Beach",
      "Burj Khalifa At the Top tickets",
      "Desert safari with BBQ dinner",
      "Dubai Marina dhow cruise",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Arrival", text: "Transfer to the hotel and an evening at the Dubai Fountain." },
      { days: "Day 2", title: "Downtown", text: "Burj Khalifa at sunset and the Dubai Mall aquarium." },
      { days: "Day 3", title: "Desert safari", text: "Dune bashing, camel ride and dinner in a Bedouin camp." },
      { days: "Day 4", title: "Old Dubai", text: "Al Fahidi, an abra across the Creek and the spice and gold souks." },
      { days: "Days 5–6", title: "Beach days", text: "Jumeirah Beach, a dhow cruise in the Marina and shopping." },
      { days: "Day 7", title: "Departure", text: "Transfer to Dubai International." },
    ],
    departures: [
      { start: "2027-01-10", price: 850, seatsLeft: 15 },
      { start: "2027-02-07", price: 890, seatsLeft: 8 },
      { start: "2027-03-07", price: 920, seatsLeft: 5 },
      { start: "2027-04-04", price: 880, seatsLeft: 11 },
    ],
    hotel: { name: "Jumeirah Beach Hotel", stars: 5, score: 9.0, note: "Sea view, private beach", image: NIGHT_POOL },
    gallery: [
      { image: img("1518684079-3c830dcef090"), caption: "Burj Al Arab from above" },
      { image: img("1526495124232-a04e1849168c"), caption: "Sheikh Zayed Road at night" },
      { image: img("1542401886-65d6c61db217"), caption: "Desert safari" },
    ],
  },
  maldives: {
    types: ["Beach", "Luxury"],
    summary:
      "Seven nights in an overwater villa in the South Malé Atoll: a seaplane transfer, snorkeling with turtles on the house reef, a sunset dolphin cruise and a private dinner on a sandbank.",
    meals: "All inclusive",
    included: [
      "Return flight to Malé",
      "Seaplane transfer to the resort",
      "7 nights in an overwater villa",
      "All inclusive meals and drinks",
      "Sunset dolphin cruise",
      "Snorkeling gear and travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Seaplane to paradise", text: "A 30-minute flight over the atolls and check-in at your villa." },
      { days: "Day 2", title: "House reef", text: "Snorkeling with turtles and reef sharks right from the villa deck." },
      { days: "Day 3", title: "Dolphin cruise", text: "A traditional dhoni boat at sunset to watch spinner dolphins." },
      { days: "Day 5", title: "Sandbank dinner", text: "A private table on a sandbank with a chef and candles." },
      { days: "Days 4–7", title: "Slow days", text: "Spa, diving, kayaking or doing nothing at all." },
      { days: "Day 8", title: "Departure", text: "Seaplane back to Malé." },
    ],
    departures: [
      { start: "2027-01-18", price: 2390, seatsLeft: 4 },
      { start: "2027-02-20", price: 2490, seatsLeft: 2 },
      { start: "2027-03-24", price: 2290, seatsLeft: 6 },
      { start: "2027-04-21", price: 2190, seatsLeft: 8 },
    ],
    hotel: { name: "Lagoon Water Villas", stars: 5, score: 9.7, note: "Villa with a glass floor", image: CLIFF_POOL },
    gallery: [
      { image: img("1540202404-a2f29016b523"), caption: "Overwater villa" },
      { image: img("1573843981267-be1999ff37cd"), caption: "The lagoon at noon" },
      { image: img("1512100356356-de1b84283e18"), caption: "Seaplane arrival" },
    ],
  },
  krabi: {
    types: ["Beach", "Adventure"],
    summary:
      "Nine nights on the Andaman coast: the limestone cliffs of Railay, a longtail boat to the Phi Phi islands and Maya Bay, kayaking in the mangroves and Thai cooking with a local family.",
    meals: "Breakfast",
    included: [
      "Return flight to Krabi with a stop in Bangkok",
      "9 nights in a 4★ hotel in Ao Nang",
      "Phi Phi islands speedboat tour",
      "Four islands longtail boat trip",
      "Mangrove kayaking tour",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Arrival in Ao Nang", text: "Transfer to the hotel and dinner on the beach road." },
      { days: "Day 2", title: "Railay", text: "Longtail boat to Railay beach, Phra Nang cave and the viewpoint." },
      { days: "Day 3", title: "Phi Phi islands", text: "Speedboat to Maya Bay, Pileh lagoon and snorkeling at Bamboo Island." },
      { days: "Day 5", title: "Four islands", text: "Tup Island sandbar, Chicken Island and Poda Island." },
      { days: "Days 6–9", title: "Free days", text: "Mangrove kayaking, the Tiger Cave temple or a Thai massage." },
      { days: "Day 10", title: "Departure", text: "Transfer to Krabi airport." },
    ],
    departures: [
      { start: "2027-01-06", price: 920, seatsLeft: 12 },
      { start: "2027-02-02", price: 960, seatsLeft: 7 },
      { start: "2027-03-02", price: 940, seatsLeft: 9 },
      { start: "2027-03-30", price: 870, seatsLeft: 16 },
    ],
    hotel: { name: "Ao Nang Cliff Resort", stars: 4, score: 8.9, note: "Pool with a view of the cliffs", image: RESORT },
    gallery: [
      { image: img("1504214208698-ea1916a2195a"), caption: "Pileh lagoon, Phi Phi" },
      { image: img("1537956965359-7573183d1f57"), caption: "Hidden beaches" },
      { image: img("1528181304800-259b08848526"), caption: "Thai temples" },
    ],
  },
  giza: {
    types: ["Culture", "Beach", "Adventure"],
    summary:
      "Eight nights from the desert to the sea: the Pyramids of Giza and the Sphinx, the Egyptian Museum and old Cairo, then a resort in Hurghada with diving on the coral reefs of the Red Sea.",
    meals: "All inclusive in Hurghada",
    included: [
      "Return flight to Cairo and from Hurghada",
      "2 nights in Cairo, 6 nights in Hurghada",
      "Guided tour of Giza and the Egyptian Museum",
      "Domestic flight Cairo – Hurghada",
      "Boat trip with snorkeling in the Red Sea",
      "Travel insurance",
    ],
    itinerary: [
      { days: "Day 1", title: "Cairo", text: "Arrival and an evening walk through Khan el-Khalili bazaar." },
      { days: "Day 2", title: "Pyramids of Giza", text: "The Great Pyramid, the Sphinx and the Egyptian Museum with an Egyptologist." },
      { days: "Day 3", title: "Fly to Hurghada", text: "Morning flight to the Red Sea and check-in at the resort." },
      { days: "Day 5", title: "Red Sea reefs", text: "Boat trip to Giftun island with snorkeling over the coral reefs." },
      { days: "Days 4–8", title: "Beach and diving", text: "Resort days, an intro dive or a quad bike ride in the desert." },
      { days: "Day 9", title: "Departure", text: "Transfer to Hurghada airport." },
    ],
    departures: [
      { start: "2027-01-14", price: 760, seatsLeft: 10 },
      { start: "2027-02-11", price: 790, seatsLeft: 6 },
      { start: "2027-03-11", price: 820, seatsLeft: 8 },
      { start: "2027-04-15", price: 740, seatsLeft: 14 },
    ],
    hotel: { name: "Hurghada Coral Beach", stars: 5, score: 8.8, note: "All inclusive, own reef", image: HOTEL_POOL },
    gallery: [
      { image: img("1553913861-c0fddf2619ee"), caption: "The Sphinx and the Great Pyramid" },
      { image: img("1572252009286-268acec5ca0a"), caption: "Old Cairo" },
      { image: SNORKEL, caption: "Red Sea reefs" },
    ],
  },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const tours: Tour[] = destinations.map((d) => ({ ...d, ...details[d.slug] }));

export const getTour = (slug: string) => tours.find((t) => t.slug === slug);

export const COUNTRIES = tours.map((t) => t.country);
export const MIN_PRICE = Math.floor(Math.min(...tours.map((t) => t.price)) / 100) * 100;
export const MAX_PRICE = Math.ceil(Math.max(...tours.map((t) => t.price)) / 100) * 100;

/** Months (YYYY-MM) that have at least one departure, in order. */
export const DEPARTURE_MONTHS = [...new Set(tours.flatMap((t) => t.departures.map((d) => d.start.slice(0, 7))))].sort();

export const monthLabel = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};

export const DURATIONS = [
  { id: "short", label: "Up to 6 nights", test: (n: number) => n <= 6 },
  { id: "week", label: "7–9 nights", test: (n: number) => n >= 7 && n <= 9 },
  { id: "long", label: "10+ nights", test: (n: number) => n >= 10 },
] as const;

/** The next departure of a tour and its price. */
export const nextDeparture = (t: Tour) => [...t.departures].sort((a, b) => a.start.localeCompare(b.start))[0];

/** "Feb 03" style label for an ISO date, independent of time zone. */
export function formatDay(iso: string, addDays = 0) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + addDays);
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, "0")}`;
}
