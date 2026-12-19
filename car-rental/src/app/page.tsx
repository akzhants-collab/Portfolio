import Image from "next/image";
import Link from "next/link";
import CarCard from "@/components/CarCard";
import Faq from "@/components/Faq";
import QuickSearch from "@/components/QuickSearch";
import {
  ArrowRightIcon,
  CalendarIcon,
  CarIcon,
  CheckIcon,
  ClockIcon,
  PinIcon,
  ShieldIcon,
  SparkIcon,
  StarIcon,
} from "@/components/Icons";
import { BRANDS, CAR_CLASSES, CLASS_INFO, cars, getCar, type CarClass } from "@/data/cars";

const CLASS_COVER: Record<CarClass, string> = {
  Economy: "volkswagen-polo",
  Comfort: "tesla-model-3",
  Business: "porsche-panamera",
  SUV: "range-rover-sport",
  Sports: "porsche-911-carrera",
};

const STEPS = [
  { icon: CarIcon, title: "Choose your car", text: "Filter our fleet by class, brand and price to find the perfect match for your trip." },
  { icon: CalendarIcon, title: "Pick your dates", text: "See live availability in the calendar and get the full price before you book." },
  { icon: PinIcon, title: "Hit the road", text: "Collect at the airport, station or office, or have the car delivered to your hotel." },
];

const BENEFITS = [
  { icon: ShieldIcon, title: "Insurance included", text: "Collision damage waiver and liability on every rental." },
  { icon: ClockIcon, title: "Free cancellation", text: "Change of plans? Cancel for free up to 48 hours before." },
  { icon: SparkIcon, title: "Spotless, new cars", text: "Every car is under 2 years old and cleaned after each trip." },
  { icon: CheckIcon, title: "No hidden fees", text: "The price you see is the price you pay at pick-up." },
];

const REVIEWS = [
  {
    name: "Sarah Mitchell",
    role: "Business traveller",
    car: "Mercedes-Benz G 500",
    text: "The car was waiting at the terminal when I landed and the whole handover took five minutes. Easily the smoothest rental I've had.",
  },
  {
    name: "Daniel Kim",
    role: "Weekend road trip",
    car: "Porsche 911 Carrera S",
    text: "Booked the 911 for my anniversary. Spotless car, fair price, and the team even suggested a great coastal route.",
  },
  {
    name: "Elena Rossi",
    role: "Family holiday",
    car: "Toyota RAV4 Hybrid",
    text: "Two kids, three suitcases, ten days. The RAV4 handled it all, and the weekly discount made it great value.",
  },
];

export default function Home() {
  const hero = getCar("mercedes-amg-gt")!;
  const featured = [...cars].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 6);
  const avgRating = (cars.reduce((s, c) => s + c.rating, 0) / cars.length).toFixed(1);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="absolute inset-y-0 right-0 hidden w-[55%] lg:block">
          <Image src={hero.image} alt={`${hero.brand} ${hero.model}`} fill priority sizes="(min-width: 1024px) 55vw, 1px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-24 lg:pt-28">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-zinc-300">
              <StarIcon width={14} height={14} className="text-accent-400" /> Rated {avgRating}/5 by 3,000+ drivers
            </p>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Drive something <span className="text-accent-400">remarkable</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
              From city hybrids to the Porsche 911. Transparent prices, free cancellation and delivery straight to
              your hotel.
            </p>
          </div>

          {/* On phones and tablets the photo sits under the headline instead of on the right. */}
          <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-3xl sm:aspect-[21/9] lg:hidden">
            <Image
              src={hero.image}
              alt={`${hero.brand} ${hero.model}`}
              fill
              priority
              sizes="(min-width: 1024px) 1px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-950">
              {hero.brand} {hero.model} · ${hero.pricePerDay}/day
            </p>
          </div>

          <div className="mt-8 max-w-3xl lg:mt-10">
            <QuickSearch />
          </div>

          <dl className="mt-14 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              [String(cars.length), "Cars in the fleet"],
              [String(BRANDS.length), "Premium brands"],
              ["24/7", "Roadside support"],
              ["5", "Pick-up points"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-3xl font-bold">{value}</dd>
                <dd className="mt-1 text-sm text-zinc-400">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Brands */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-8 sm:px-6 lg:px-8">
          {BRANDS.map((b) => (
            <Link
              key={b}
              href={`/cars?brand=${encodeURIComponent(b)}`}
              className="font-display text-base font-semibold tracking-tight text-zinc-400 transition hover:text-ink-950"
            >
              {b}
            </Link>
          ))}
        </div>
      </section>

      {/* Classes */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Browse by class" title="A car for every kind of trip" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CAR_CLASSES.map((c, i) => {
            const cover = getCar(CLASS_COVER[c])!;
            const inClass = cars.filter((car) => car.carClass === c);
            const from = Math.min(...inClass.map((car) => car.pricePerDay));
            return (
              <Link
                key={c}
                href={`/cars?class=${c}`}
                className={`group relative flex min-h-72 flex-col justify-end overflow-hidden rounded-3xl p-5 text-white ${
                  i === 0 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <Image
                  src={cover.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                <div className="relative">
                  <p className="text-xs font-medium text-zinc-300">{inClass.length} cars · from ${from}/day</p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{c}</h3>
                  <p className="mt-1 text-sm text-zinc-300">{CLASS_INFO[c].tagline}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-400 transition group-hover:gap-2">
                    View cars <ArrowRightIcon width={16} height={16} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Most loved" title="Top rated by our drivers" />
            <Link
              href="/cars"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:border-ink-950"
            >
              View all {cars.length} cars <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((car) => <CarCard key={car.slug} car={car} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-16 bg-ink-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="How it works" title="On the road in three steps" dark />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-3xl border border-white/10 bg-white/[0.03] p-8">
                <span className="absolute right-6 top-4 font-display text-6xl font-bold text-white/5">0{i + 1}</span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-400 text-ink-950">
                  <Icon />
                </span>
                <h3 className="mt-6 font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-zinc-400">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <SectionHeading eyebrow="Why Velora" title="Renting a car should be the easy part of your trip" />
            <p className="mt-5 max-w-md leading-relaxed text-zinc-500">
              We keep things simple: new cars, honest prices and real people on the phone whenever you need them.
            </p>
            <Link
              href="/cars"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink-950 px-6 py-3 font-semibold text-white transition hover:bg-ink-800"
            >
              Find your car <ArrowRightIcon width={18} height={18} />
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-3xl bg-white p-6 ring-1 ring-zinc-200">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-400/20 text-accent-600">
                  <Icon />
                </span>
                <h3 className="mt-4 font-semibold text-ink-950">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-500">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Reviews" title="What our drivers say" center />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <li key={r.name} className="flex flex-col rounded-3xl bg-zinc-50 p-8 ring-1 ring-zinc-200">
                <div className="flex gap-0.5 text-accent-500">
                  {Array.from({ length: 5 }).map((_, i) => <StarIcon key={i} width={16} height={16} />)}
                </div>
                <blockquote className="mt-4 flex-1 leading-relaxed text-zinc-700">&ldquo;{r.text}&rdquo;</blockquote>
                <div className="mt-6 flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-ink-950 font-semibold text-white">
                    {r.name.split(" ").map((p) => p[0]).join("")}
                  </span>
                  <div>
                    <p className="font-semibold text-ink-950">{r.name}</p>
                    <p className="text-sm text-zinc-500">{r.role} · {r.car}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-20 sm:px-6">
        <SectionHeading eyebrow="FAQ" title="Questions? We've got answers" center />
        <div className="mt-10">
          <Faq />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-accent-400 px-8 py-14 sm:px-14">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent-300" />
          <div className="absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-accent-500/40" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">
                Ready for your next drive?
              </h2>
              <p className="mt-3 max-w-lg text-ink-800">
                Book in under a minute. Pay at pick-up, cancel for free up to 48 hours before.
              </p>
            </div>
            <Link
              href="/cars"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink-950 px-7 py-4 font-semibold text-white transition hover:bg-ink-800"
            >
              Browse the fleet <ArrowRightIcon width={18} height={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({
  eyebrow,
  title,
  dark,
  center,
}: {
  eyebrow: string;
  title: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <p className={`text-sm font-semibold uppercase tracking-wider ${dark ? "text-accent-400" : "text-accent-600"}`}>
        {eyebrow}
      </p>
      <h2
        className={`mt-2 max-w-xl font-display text-3xl font-bold tracking-tight sm:text-4xl ${
          dark ? "text-white" : "text-ink-950"
        } ${center ? "mx-auto" : ""}`}
      >
        {title}
      </h2>
    </div>
  );
}
