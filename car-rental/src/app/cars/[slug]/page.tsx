import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Booking from "@/components/Booking";
import CarCard from "@/components/CarCard";
import CarImage from "@/components/CarImage";
import {
  BagIcon,
  BoltIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  DoorIcon,
  FuelIcon,
  GaugeIcon,
  GearIcon,
  SeatIcon,
  ShieldIcon,
  StarIcon,
} from "@/components/Icons";
import { cars, getCar, getSimilarCars } from "@/data/cars";

export function generateStaticParams() {
  return cars.map((car) => ({ slug: car.slug }));
}

export async function generateMetadata({ params }: PageProps<"/cars/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const car = getCar(slug);
  if (!car) return { title: "Car not found" };
  return {
    title: `${car.brand} ${car.model}`,
    description: `Rent the ${car.brand} ${car.model} from $${car.pricePerDay}/day. ${car.description}`,
    openGraph: { images: [car.image] },
  };
}

const TERMS = [
  { icon: ShieldIcon, title: "Basic insurance included", text: "Collision damage waiver with a $500 excess." },
  { icon: ClockIcon, title: "Free cancellation", text: "Cancel up to 48 hours before pick-up at no cost." },
  { icon: GaugeIcon, title: "300 km per day", text: "Extra kilometres are $0.25 each." },
];

export default async function CarPage({ params }: PageProps<"/cars/[slug]">) {
  const { slug } = await params;
  const car = getCar(slug);
  if (!car) notFound();

  const similar = getSimilarCars(car);
  const specs = [
    { icon: SeatIcon, label: "Seats", value: car.seats },
    { icon: DoorIcon, label: "Doors", value: car.doors },
    { icon: GearIcon, label: "Gearbox", value: car.transmission },
    { icon: FuelIcon, label: "Fuel", value: car.fuel },
    { icon: BoltIcon, label: "Power", value: `${car.power} hp` },
    { icon: GaugeIcon, label: "0–100 km/h", value: `${car.acceleration} s` },
    { icon: BagIcon, label: "Luggage", value: `${car.luggage} bags` },
    { icon: StarIcon, label: "Rating", value: `${car.rating.toFixed(1)} / 5` },
  ];
  const weekly = Math.round(car.pricePerDay * 0.9);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 whitespace-nowrap text-sm text-zinc-500">
          <Link href="/" className="hover:text-ink-950">Home</Link>
          <ChevronRightIcon width={14} height={14} />
          <Link href="/cars" className="hover:text-ink-950">Our fleet</Link>
          <ChevronRightIcon width={14} height={14} />
          <Link href={`/cars?class=${car.carClass}`} className="hover:text-ink-950">{car.carClass}</Link>
          <ChevronRightIcon width={14} height={14} />
          <span className="min-w-0 truncate font-medium text-ink-950">{car.brand} {car.model}</span>
        </nav>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <div className="min-w-0">
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-zinc-200">
            <CarImage car={car} priority sizes="(min-width: 1024px) 800px, 100vw" />
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-semibold text-ink-900 backdrop-blur">
              {car.carClass}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{car.brand} · {car.year}</p>
              <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-ink-950">{car.model}</h1>
            </div>
            <p className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm shadow-sm ring-1 ring-zinc-200">
              <StarIcon width={16} height={16} className="text-accent-500" />
              <span className="font-semibold text-ink-950">{car.rating.toFixed(1)}</span>
              <span className="text-zinc-500">({car.reviews} reviews)</span>
            </p>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {specs.map(({ icon: Icon, label, value }) => (
              <li key={label} className="rounded-2xl border border-zinc-200 bg-white p-4">
                <Icon className="text-accent-600" />
                <p className="mt-3 text-xs text-zinc-500">{label}</p>
                <p className="font-semibold text-ink-950">{value}</p>
              </li>
            ))}
          </ul>

          <section className="mt-10">
            <h2 className="font-display text-2xl font-semibold text-ink-950">About this car</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-zinc-600">{car.description}</p>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-2xl font-semibold text-ink-950">Features</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {car.features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-zinc-700">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-400/20 text-accent-600">
                    <CheckIcon width={14} height={14} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-2xl font-semibold text-ink-950">Rental terms</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {TERMS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200">
                  <Icon className="text-ink-950" />
                  <p className="mt-3 font-semibold text-ink-950">{title}</p>
                  <p className="mt-1 text-sm text-zinc-500">{text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-zinc-500">
              Minimum driver age 21 (25 for Business and Sports). A valid driving licence held for at least 2 years
              and a credit card for the deposit are required.
            </p>
          </section>

          <section id="booking" className="mt-12 scroll-mt-24">
            <h2 className="font-display text-2xl font-semibold text-ink-950">Availability &amp; booking</h2>
            <p className="mt-2 text-zinc-500">Pick your dates, add extras and reserve in under a minute.</p>
            <div className="mt-6">
              <Booking car={car} />
            </div>
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl bg-ink-950 p-6 text-white shadow-xl shadow-ink-950/20">
            <p className="text-sm text-zinc-400">Price per day</p>
            <p className="mt-1">
              <span className="font-display text-5xl font-bold">${car.pricePerDay}</span>
              <span className="text-zinc-400"> / day</span>
            </p>
            <ul className="mt-6 space-y-3 border-y border-white/10 py-5 text-sm">
              <li className="flex justify-between"><span className="text-zinc-400">1–6 days</span><span>${car.pricePerDay} / day</span></li>
              <li className="flex justify-between"><span className="text-zinc-400">7+ days</span><span className="text-accent-400">${weekly} / day (−10%)</span></li>
              <li className="flex justify-between"><span className="text-zinc-400">Deposit</span><span>{car.pricePerDay >= 200 ? "$1,500" : "$500"}</span></li>
            </ul>
            <a
              href="#booking"
              className="mt-6 block rounded-full bg-accent-400 py-3.5 text-center font-semibold text-ink-950 transition hover:bg-accent-300"
            >
              Check availability
            </a>
            <p className="mt-4 text-center text-xs text-zinc-400">No payment now · Free cancellation</p>
          </div>
        </aside>
      </div>

      {/* Mobile price bar */}
      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <p>
          <span className="font-display text-2xl font-bold text-ink-950">${car.pricePerDay}</span>
          <span className="text-sm text-zinc-500"> / day</span>
        </p>
        <a href="#booking" className="rounded-full bg-accent-400 px-6 py-3 text-sm font-semibold text-ink-950">
          Check availability
        </a>
      </div>

      <section className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink-950">You may also like</h2>
            <Link href="/cars" className="text-sm font-semibold text-ink-950 hover:underline">View all cars</Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((c) => <CarCard key={c.slug} car={c} />)}
          </div>
        </div>
      </section>
    </>
  );
}
