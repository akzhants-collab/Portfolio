import type { Departure, Tour } from "@/data/tours";

export const CHILD_DISCOUNT = 0.3;

export const DEPARTURE_CITIES = ["Almaty (ALA)", "Astana (NQZ)", "Shymkent (CIT)", "Tashkent (TAS)"];

export interface HotelOption {
  id: "lower" | "base" | "upper";
  label: string;
  note: string;
  image: string;
  /** Change to the tour price, per traveler. */
  delta: number;
}

const round10 = (n: number) => Math.round(n / 10) * 10;
const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=400&q=80`;

export function hotelOptions(tour: Tour): HotelOption[] {
  const s = tour.hotel.stars;
  return [
    {
      id: "lower",
      label: `${s - 1}★ Comfort`,
      note: "Simple, clean and central",
      image: img("1566073771259-6a8506099945"),
      delta: -round10(tour.price * 0.1),
    },
    { id: "base", label: `${s}★ ${tour.hotel.name}`, note: tour.hotel.note, image: tour.hotel.image, delta: 0 },
    {
      id: "upper",
      label: s >= 5 ? "5★ Signature suite" : "5★ Luxury",
      note: s >= 5 ? "Bigger suite and butler service" : "Spa, rooftop pool, best views",
      image: img("1571896349842-33c89424de2d"),
      delta: round10(tour.price * 0.35),
    },
  ];
}

export const ROOMS = [
  { id: "standard", label: "Standard", perNight: 0 },
  { id: "view", label: "Sea or city view", perNight: 20 },
  { id: "suite", label: "Family suite", perNight: 60 },
] as const;
export type RoomId = (typeof ROOMS)[number]["id"];

const MEAL_LEVELS = [
  { label: "Breakfast", perNight: 0 },
  { label: "Half board", perNight: 18 },
  { label: "All inclusive", perNight: 35 },
];

/** Meal plans available for a tour, starting from the one included in the price. */
export function mealOptions(tour: Tour) {
  const base = tour.meals.startsWith("All inclusive") ? 2 : tour.meals.includes("dinner") ? 1 : 0;
  return MEAL_LEVELS.slice(base).map((m) => ({
    label: m.label,
    /** Extra per traveler per night. */
    perNight: m.perNight - MEAL_LEVELS[base].perNight,
  }));
}

export const ADDONS = [
  { id: "insurance", label: "Extended insurance", price: 25, per: "traveler" as const },
  { id: "excursions", label: "Excursion pack", price: 120, per: "traveler" as const },
  { id: "vip", label: "Airport VIP lounge", price: 60, per: "traveler" as const },
  { id: "transfer", label: "Private transfers", price: 45, per: "booking" as const },
  { id: "photo", label: "Photo session", price: 90, per: "booking" as const },
];
export type AddonId = (typeof ADDONS)[number]["id"];

export interface BookingChoice {
  departure: Departure;
  adults: number;
  children: number;
  hotel: HotelOption;
  room: RoomId;
  meal: number;
  addons: AddonId[];
}

export interface PriceLine {
  label: string;
  amount: number;
}

export function priceBreakdown(tour: Tour, c: BookingChoice) {
  const travelers = c.adults + c.children;
  const rooms = Math.ceil(travelers / 2);
  const meal = mealOptions(tour)[c.meal] ?? mealOptions(tour)[0];
  const room = ROOMS.find((r) => r.id === c.room)!;
  const lines: PriceLine[] = [
    { label: `Tour × ${c.adults} ${c.adults === 1 ? "adult" : "adults"}`, amount: c.departure.price * c.adults },
  ];
  if (c.children)
    lines.push({
      label: `${c.children} ${c.children === 1 ? "child" : "children"} (−30%)`,
      amount: Math.round(c.departure.price * (1 - CHILD_DISCOUNT)) * c.children,
    });
  if (c.hotel.delta) lines.push({ label: `Hotel: ${c.hotel.label}`, amount: c.hotel.delta * travelers });
  if (room.perNight) lines.push({ label: `Room: ${room.label}`, amount: room.perNight * tour.nights * rooms });
  if (meal.perNight) lines.push({ label: `Meals: ${meal.label}`, amount: meal.perNight * tour.nights * travelers });
  for (const id of c.addons) {
    const a = ADDONS.find((x) => x.id === id)!;
    lines.push({ label: a.label, amount: a.per === "traveler" ? a.price * travelers : a.price });
  }
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const savings = tour.oldPrice ? (tour.oldPrice - tour.price) * c.adults : 0;
  return { lines, total, savings, travelers, rooms, meal, room };
}

/** Short reference like WF-7K2Q9M. */
export function makeRef(prefix = "WF") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${s}`;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;
