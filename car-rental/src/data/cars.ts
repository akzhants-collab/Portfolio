export type CarClass = "Economy" | "Comfort" | "Business" | "SUV" | "Sports";
export type Transmission = "Automatic" | "Manual";
export type Fuel = "Petrol" | "Diesel" | "Hybrid" | "Electric";

export interface Car {
  slug: string;
  brand: string;
  model: string;
  year: number;
  carClass: CarClass;
  pricePerDay: number;
  seats: number;
  doors: number;
  transmission: Transmission;
  fuel: Fuel;
  power: number; // hp
  acceleration: number; // 0-100 km/h, seconds
  luggage: number; // bags
  rating: number;
  reviews: number;
  image: string;
  description: string;
  features: string[];
  /** Days already booked, as [startOffset, endOffset] from today (demo data). */
  booked: [number, number][];
}

const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const CAR_CLASSES: CarClass[] = ["Economy", "Comfort", "Business", "SUV", "Sports"];

export const CLASS_INFO: Record<CarClass, { tagline: string; from: string }> = {
  Economy: { tagline: "Smart and efficient for city trips", from: "Compact" },
  Comfort: { tagline: "Room to relax on longer drives", from: "Mid-size" },
  Business: { tagline: "Executive sedans for every meeting", from: "Executive" },
  SUV: { tagline: "Space and confidence on any road", from: "Family" },
  Sports: { tagline: "Pure performance for the weekend", from: "Performance" },
};

export const cars: Car[] = [
  {
    slug: "volkswagen-polo",
    brand: "Volkswagen",
    model: "Polo 1.0 TSI",
    year: 2024,
    carClass: "Economy",
    pricePerDay: 39,
    seats: 5,
    doors: 5,
    transmission: "Manual",
    fuel: "Petrol",
    power: 95,
    acceleration: 10.8,
    luggage: 2,
    rating: 4.5,
    reviews: 311,
    image: u("photo-1541899481282-d53bffe3c35d"),
    description:
      "Small on the outside, surprisingly roomy inside. The Polo is easy to park, sips fuel and is the smartest choice for city breaks.",
    features: ["App-Connect", "Front assist", "Cruise control", "LED headlights", "Bluetooth", "Rear parking sensors"],
    booked: [[2, 3], [9, 11], [22, 24]],
  },
  {
    slug: "hyundai-accent",
    brand: "Hyundai",
    model: "Accent Sedan",
    year: 2024,
    carClass: "Economy",
    pricePerDay: 42,
    seats: 5,
    doors: 4,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 123,
    acceleration: 10.2,
    luggage: 3,
    rating: 4.5,
    reviews: 264,
    image: u("photo-1619767886558-efdc259cde1a"),
    description:
      "A comfortable, no-fuss sedan with an automatic gearbox and a big boot. Great value for airport runs and longer stays.",
    features: ["Apple CarPlay", "Android Auto", "Rear camera", "Cruise control", "Climate control", "USB-C charging"],
    booked: [[1, 2], [7, 8], [18, 21]],
  },
  {
    slug: "nissan-juke",
    brand: "Nissan",
    model: "Juke N-Connecta",
    year: 2025,
    carClass: "Economy",
    pricePerDay: 49,
    seats: 5,
    doors: 5,
    transmission: "Automatic",
    fuel: "Hybrid",
    power: 143,
    acceleration: 10.1,
    luggage: 2,
    rating: 4.6,
    reviews: 198,
    image: u("photo-1609521263047-f8f205293f24"),
    description:
      "A compact crossover with a raised driving position and hybrid efficiency. Stylish, practical and easy on the budget.",
    features: ["Hybrid drivetrain", "360° camera", "Wireless charging", "ProPILOT assist", "Heated seats", "Bose headrest speakers"],
    booked: [[4, 6], [13, 14], [26, 28]],
  },
  {
    slug: "toyota-camry",
    brand: "Toyota",
    model: "Camry Hybrid",
    year: 2025,
    carClass: "Comfort",
    pricePerDay: 65,
    seats: 5,
    doors: 4,
    transmission: "Automatic",
    fuel: "Hybrid",
    power: 225,
    acceleration: 7.9,
    luggage: 3,
    rating: 4.7,
    reviews: 341,
    image: u("photo-1621007947382-bb3c3994e3fb"),
    description:
      "Smooth, quiet and incredibly economical. The Camry Hybrid is the comfortable mid-size sedan our customers book again and again.",
    features: ["Hybrid drivetrain", "Adaptive cruise control", "Lane tracing assist", "JBL audio", "Heated seats", "Wireless CarPlay"],
    booked: [[0, 1], [8, 10], [20, 22]],
  },
  {
    slug: "tesla-model-3",
    brand: "Tesla",
    model: "Model 3 Long Range",
    year: 2025,
    carClass: "Comfort",
    pricePerDay: 89,
    seats: 5,
    doors: 4,
    transmission: "Automatic",
    fuel: "Electric",
    power: 498,
    acceleration: 4.4,
    luggage: 3,
    rating: 4.9,
    reviews: 214,
    image: u("photo-1560958089-b8a1929cea89"),
    description:
      "Quiet, quick and fully electric. Up to 600 km of range, Autopilot and free charging at partner stations make the Model 3 the easiest way to explore the city and beyond.",
    features: ["Autopilot", "Free Supercharging", "Glass roof", "Premium audio", "Heated seats", "Phone as key"],
    booked: [[3, 5], [12, 16], [27, 30]],
  },
  {
    slug: "bmw-430i-coupe",
    brand: "BMW",
    model: "430i Coupé",
    year: 2024,
    carClass: "Comfort",
    pricePerDay: 119,
    seats: 4,
    doors: 2,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 245,
    acceleration: 6.2,
    luggage: 2,
    rating: 4.7,
    reviews: 102,
    image: u("photo-1502877338535-766e1452684a"),
    description:
      "Elegant two-door styling with everyday comfort. The 4 Series Coupé is perfect for couples who want a little extra style on their trip.",
    features: ["Live Cockpit Professional", "Harman Kardon audio", "Sport seats", "Parking assistant", "Ambient lighting", "Wireless charging"],
    booked: [[5, 6], [15, 17]],
  },
  {
    slug: "bmw-m5",
    brand: "BMW",
    model: "M5 Competition",
    year: 2024,
    carClass: "Business",
    pricePerDay: 229,
    seats: 5,
    doors: 4,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 625,
    acceleration: 3.3,
    luggage: 3,
    rating: 4.9,
    reviews: 77,
    image: u("photo-1555215695-3004980ad54e"),
    description:
      "An executive sedan with a supercar heart. Room for five, a refined cabin and a 625 hp V8 for when the meeting is over.",
    features: ["M xDrive AWD", "Bowers & Wilkins audio", "Massage seats", "Head-up display", "Soft-close doors", "Driving Assistant Professional"],
    booked: [[2, 4], [11, 12], [24, 25]],
  },
  {
    slug: "audi-rs7-sportback",
    brand: "Audi",
    model: "RS 7 Sportback",
    year: 2025,
    carClass: "Business",
    pricePerDay: 259,
    seats: 5,
    doors: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 600,
    acceleration: 3.6,
    luggage: 4,
    rating: 4.8,
    reviews: 69,
    image: u("photo-1606152421802-db97b9c7a11b"),
    description:
      "Coupé lines, sedan practicality and quattro grip. The RS 7 is a fast, beautifully built grand tourer for business trips with style.",
    features: ["quattro AWD", "Bang & Olufsen 3D audio", "Matrix LED headlights", "Virtual Cockpit Plus", "Air suspension", "Night vision"],
    booked: [[6, 8], [19, 20]],
  },
  {
    slug: "porsche-panamera",
    brand: "Porsche",
    model: "Panamera 4 E-Hybrid",
    year: 2025,
    carClass: "Business",
    pricePerDay: 289,
    seats: 4,
    doors: 5,
    transmission: "Automatic",
    fuel: "Hybrid",
    power: 470,
    acceleration: 4.1,
    luggage: 3,
    rating: 5.0,
    reviews: 48,
    image: u("photo-1503376780353-7e6692767b70"),
    description:
      "Four seats, plug-in hybrid efficiency and unmistakable Porsche performance. Ideal for VIP guests, weddings and special occasions.",
    features: ["Plug-in hybrid", "Adaptive air suspension", "BOSE surround sound", "Four-zone climate", "Sport Chrono", "Soft-close doors"],
    booked: [[0, 2], [9, 10], [21, 23]],
  },
  {
    slug: "honda-cr-v",
    brand: "Honda",
    model: "CR-V e:HEV",
    year: 2025,
    carClass: "SUV",
    pricePerDay: 72,
    seats: 5,
    doors: 5,
    transmission: "Automatic",
    fuel: "Hybrid",
    power: 184,
    acceleration: 9.4,
    luggage: 4,
    rating: 4.6,
    reviews: 226,
    image: u("photo-1519641471654-76ce0107ad1b"),
    description:
      "A sensible family SUV with a huge boot and generous rear legroom. Comfortable, frugal and ready for road trips in any weather.",
    features: ["Hybrid AWD", "Honda Sensing", "Power tailgate", "Heated seats", "Apple CarPlay", "Roof rails"],
    booked: [[3, 4], [10, 13], [25, 27]],
  },
  {
    slug: "toyota-rav4",
    brand: "Toyota",
    model: "RAV4 Hybrid AWD",
    year: 2025,
    carClass: "SUV",
    pricePerDay: 79,
    seats: 5,
    doors: 5,
    transmission: "Automatic",
    fuel: "Hybrid",
    power: 222,
    acceleration: 8.1,
    luggage: 4,
    rating: 4.7,
    reviews: 288,
    image: u("photo-1617469767053-d3b523a0b982"),
    description:
      "The world's favourite SUV for a reason. All-wheel drive, hybrid efficiency and plenty of space for the whole family's luggage.",
    features: ["Hybrid AWD", "Toyota Safety Sense", "Roof rails", "Wireless CarPlay", "Heated seats", "Power tailgate"],
    booked: [[1, 3], [14, 15], [23, 26]],
  },
  {
    slug: "range-rover-sport",
    brand: "Land Rover",
    model: "Range Rover Sport",
    year: 2025,
    carClass: "SUV",
    pricePerDay: 229,
    seats: 5,
    doors: 5,
    transmission: "Automatic",
    fuel: "Hybrid",
    power: 460,
    acceleration: 5.4,
    luggage: 4,
    rating: 4.8,
    reviews: 88,
    image: u("photo-1563720223185-11003d516935"),
    description:
      "Luxury that goes anywhere. Air suspension, Terrain Response 2 and a beautifully finished interior make the Range Rover Sport equally at home in the city and in the mountains.",
    features: ["Air suspension", "Terrain Response 2", "Meridian audio", "Heated & cooled seats", "Pivi Pro", "Tow hitch"],
    booked: [[1, 4], [10, 12], [25, 26]],
  },
  {
    slug: "mercedes-g-class",
    brand: "Mercedes-Benz",
    model: "G 500",
    year: 2024,
    carClass: "SUV",
    pricePerDay: 349,
    seats: 5,
    doors: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 449,
    acceleration: 5.9,
    luggage: 4,
    rating: 4.9,
    reviews: 57,
    image: u("photo-1520031441872-265e4ff70366"),
    description:
      "An off-road legend with a luxury cabin. Three locking differentials, a hand-built V8 and road presence like nothing else.",
    features: ["3 locking differentials", "Burmester sound", "Massage seats", "360° camera", "Widescreen cockpit", "Off-road package"],
    booked: [[5, 8], [17, 18]],
  },
  {
    slug: "ford-mustang-gt",
    brand: "Ford",
    model: "Mustang GT",
    year: 2024,
    carClass: "Sports",
    pricePerDay: 169,
    seats: 4,
    doors: 2,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 480,
    acceleration: 4.6,
    luggage: 2,
    rating: 4.7,
    reviews: 157,
    image: u("photo-1494976388531-d1058494cdd8"),
    description:
      "V8 power and classic American muscle. The Mustang GT is the ultimate road-trip car, with a soundtrack to match the view.",
    features: ["5.0L V8", "Active valve exhaust", "B&O sound system", "Selectable drive modes", "Digital cluster", "Heated seats"],
    booked: [[0, 2], [14, 17]],
  },
  {
    slug: "chevrolet-camaro",
    brand: "Chevrolet",
    model: "Camaro 2SS",
    year: 2024,
    carClass: "Sports",
    pricePerDay: 159,
    seats: 4,
    doors: 2,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 455,
    acceleration: 4.0,
    luggage: 2,
    rating: 4.6,
    reviews: 121,
    image: u("photo-1552519507-da3b142c6e3d"),
    description:
      "Big V8, rear-wheel drive and bold looks. The Camaro SS turns a weekend escape into something you will talk about for years.",
    features: ["6.2L V8", "Magnetic Ride Control", "Brembo brakes", "Bose audio", "Head-up display", "Launch control"],
    booked: [[4, 5], [12, 13], [28, 30]],
  },
  {
    slug: "bmw-m4-competition",
    brand: "BMW",
    model: "M4 Competition",
    year: 2024,
    carClass: "Sports",
    pricePerDay: 249,
    seats: 4,
    doors: 2,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 510,
    acceleration: 3.9,
    luggage: 2,
    rating: 4.8,
    reviews: 96,
    image: u("photo-1549399542-7e3f8b79c341"),
    description:
      "A twin-turbo inline-six, sharp handling and carbon bucket seats. The M4 Competition is thrilling on a mountain road and civilised in town.",
    features: ["M Carbon seats", "Harman Kardon audio", "Head-up display", "Adaptive M suspension", "Launch control", "Parking assistant"],
    booked: [[1, 2], [8, 11], [20, 22]],
  },
  {
    slug: "porsche-911-carrera",
    brand: "Porsche",
    model: "911 Carrera S",
    year: 2025,
    carClass: "Sports",
    pricePerDay: 399,
    seats: 4,
    doors: 2,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 480,
    acceleration: 3.5,
    luggage: 1,
    rating: 5.0,
    reviews: 64,
    image: u("photo-1614162692292-7ac56d7f7f1e"),
    description:
      "The icon. A rear-mounted flat-six, PDK gearbox and razor-sharp steering. Book the 911 for a coastal drive you will remember.",
    features: ["Sport Chrono package", "PASM suspension", "BOSE surround sound", "Sport exhaust", "Leather interior", "Front axle lift"],
    booked: [[5, 7], [13, 14], [24, 28]],
  },
  {
    slug: "mercedes-amg-gt",
    brand: "Mercedes-Benz",
    model: "AMG GT 63",
    year: 2025,
    carClass: "Sports",
    pricePerDay: 449,
    seats: 4,
    doors: 2,
    transmission: "Automatic",
    fuel: "Petrol",
    power: 585,
    acceleration: 3.2,
    luggage: 2,
    rating: 4.9,
    reviews: 41,
    image: u("photo-1616788494707-ec28f08d05a1"),
    description:
      "Hand-built AMG V8, all-wheel drive and a cabin finished like a luxury yacht. The fastest way to make an entrance.",
    features: ["AMG Performance 4MATIC+", "Burmester sound", "AMG Ride Control", "Carbon trim", "Head-up display", "Track Pace app"],
    booked: [[3, 6], [16, 19]],
  },
];

export const BRANDS = Array.from(new Set(cars.map((c) => c.brand))).sort();
export const MIN_PRICE = Math.min(...cars.map((c) => c.pricePerDay));
export const MAX_PRICE = Math.max(...cars.map((c) => c.pricePerDay));

export function getCar(slug: string) {
  return cars.find((c) => c.slug === slug);
}

export function getSimilarCars(car: Car, limit = 3) {
  return cars
    .filter((c) => c.slug !== car.slug)
    .sort((a, b) => {
      const score = (c: Car) =>
        (c.carClass === car.carClass ? 0 : 1000) + Math.abs(c.pricePerDay - car.pricePerDay);
      return score(a) - score(b);
    })
    .slice(0, limit);
}

export const LOCATIONS = [
  "Airport Terminal 1",
  "Airport Terminal 2",
  "Central Railway Station",
  "City Center Office",
  "Hotel delivery (+$25)",
];

export const EXTRAS = [
  { id: "insurance", label: "Full coverage insurance", price: 19, per: "day" as const },
  { id: "child-seat", label: "Child seat", price: 7, per: "day" as const },
  { id: "driver", label: "Additional driver", price: 10, per: "day" as const },
  { id: "gps", label: "Pocket Wi‑Fi router", price: 5, per: "day" as const },
];
