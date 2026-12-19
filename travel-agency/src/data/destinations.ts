export interface Destination {
  slug: string;
  country: string;
  place: string;
  /** Short tour name shown as the big title. */
  title: string;
  description: string;
  image: string;
  /** Price per person, USD. */
  price: number;
  /** Price before the current discount, if there is one. */
  oldPrice?: number;
  nights: number;
  rating: number;
  reviews: number;
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2400&q=80`;

export const destinations: Destination[] = [
  {
    slug: "rome",
    country: "Italy",
    place: "Rome",
    title: "Eternal Rome",
    description:
      "Walk the Colosseum at golden hour, toss a coin into the Trevi Fountain and end every evening with pasta in Trastevere.",
    image: u("1552832230-c0197dd311b5"),
    price: 1290,
    oldPrice: 1490,
    nights: 7,
    rating: 4.9,
    reviews: 318,
  },
  {
    slug: "phu-quoc",
    country: "Vietnam",
    place: "Phu Quoc",
    title: "Phu Quoc Island",
    description:
      "White sand of Sao Beach, the longest sea cable car in the world and the famous sunsets of Vietnam's pearl island.",
    image: u("1507525428034-b723cf961d3e"),
    price: 980,
    oldPrice: 1150,
    nights: 10,
    rating: 4.8,
    reviews: 241,
  },
  {
    slug: "bali",
    country: "Indonesia",
    place: "Bali",
    title: "Bali Temples",
    description:
      "Lake temples in the morning mist, rice terraces of Ubud and the surf beaches of Uluwatu in one unforgettable trip.",
    image: u("1537996194471-e657df975ab4"),
    price: 1140,
    nights: 10,
    rating: 4.9,
    reviews: 402,
  },
  {
    slug: "cappadocia",
    country: "Turkey",
    place: "Cappadocia",
    title: "Cappadocia Skies",
    description:
      "Sunrise in a hot air balloon over the fairy chimneys, nights in a cave hotel and a walk through ancient underground cities.",
    image: u("1641128324972-af3212f0f6bd"),
    price: 690,
    nights: 5,
    rating: 4.8,
    reviews: 276,
  },
  {
    slug: "dubai",
    country: "UAE",
    place: "Dubai",
    title: "Dubai Lights",
    description:
      "Sunset from the top of the Burj Khalifa, a desert safari with dinner under the stars and the beaches of Jumeirah.",
    image: u("1512453979798-5ea266f8880c"),
    price: 850,
    oldPrice: 990,
    nights: 6,
    rating: 4.7,
    reviews: 355,
  },
  {
    slug: "maldives",
    country: "Maldives",
    place: "Malé Atoll",
    title: "Maldives Escape",
    description:
      "An overwater villa, snorkeling with turtles on the house reef and a private dinner on a sandbank in the Indian Ocean.",
    image: u("1514282401047-d79a71a590e8"),
    price: 2390,
    nights: 7,
    rating: 5.0,
    reviews: 129,
  },
  {
    slug: "krabi",
    country: "Thailand",
    place: "Krabi",
    title: "Krabi Lagoons",
    description:
      "Longtail boats, the limestone cliffs of Railay and island hopping across the turquoise Andaman Sea.",
    image: u("1552465011-b4e21bf6e79a"),
    price: 920,
    nights: 9,
    rating: 4.8,
    reviews: 198,
  },
  {
    slug: "giza",
    country: "Egypt",
    place: "Giza",
    title: "Land of Pharaohs",
    description:
      "Stand before the Great Pyramids, sail the Nile on a cruise and dive the coral reefs of the Red Sea.",
    image: u("1539650116574-8efeb43e2750"),
    price: 760,
    nights: 8,
    rating: 4.7,
    reviews: 223,
  },
];

export const formatPrice = (usd: number) => `$${usd.toLocaleString("en-US")}`;

export interface DestinationFacts {
  /** Best months to travel, 1–12. */
  bestMonths: number[];
  bestTime: string;
  /** Approximate flight time from Almaty. */
  flight: string;
  climate: string;
  highlights: string[];
}

export const destinationFacts: Record<string, DestinationFacts> = {
  rome: {
    bestMonths: [4, 5, 6, 9, 10],
    bestTime: "Apr – Jun, Sep – Oct",
    flight: "~8 h, 1 stop",
    climate: "+18…+28 °C",
    highlights: ["Colosseum", "Vatican", "Trevi Fountain"],
  },
  "phu-quoc": {
    bestMonths: [11, 12, 1, 2, 3, 4],
    bestTime: "Nov – Apr",
    flight: "~8 h, 1 stop",
    climate: "+27…+32 °C",
    highlights: ["Sao Beach", "Hon Thom cable car", "Night market"],
  },
  bali: {
    bestMonths: [4, 5, 6, 7, 8, 9, 10],
    bestTime: "Apr – Oct",
    flight: "~10 h, 1 stop",
    climate: "+26…+31 °C",
    highlights: ["Ubud rice terraces", "Uluwatu", "Lempuyang"],
  },
  cappadocia: {
    bestMonths: [4, 5, 6, 9, 10],
    bestTime: "Apr – Jun, Sep – Oct",
    flight: "~7 h, 1 stop",
    climate: "+15…+28 °C",
    highlights: ["Balloon flight", "Cave hotels", "Istanbul"],
  },
  dubai: {
    bestMonths: [11, 12, 1, 2, 3],
    bestTime: "Nov – Mar",
    flight: "~4 h direct",
    climate: "+24…+30 °C",
    highlights: ["Burj Khalifa", "Desert safari", "Jumeirah"],
  },
  maldives: {
    bestMonths: [11, 12, 1, 2, 3, 4],
    bestTime: "Nov – Apr",
    flight: "~7 h, 1 stop",
    climate: "+28…+31 °C",
    highlights: ["Water villas", "House reef", "Sandbank dinner"],
  },
  krabi: {
    bestMonths: [11, 12, 1, 2, 3, 4],
    bestTime: "Nov – Apr",
    flight: "~8 h, 1 stop",
    climate: "+27…+33 °C",
    highlights: ["Railay", "Phi Phi islands", "Four islands"],
  },
  giza: {
    bestMonths: [10, 11, 12, 1, 2, 3, 4],
    bestTime: "Oct – Apr",
    flight: "~6 h, 1 stop",
    climate: "+20…+29 °C",
    highlights: ["Pyramids", "Egyptian Museum", "Red Sea reefs"],
  },
};
