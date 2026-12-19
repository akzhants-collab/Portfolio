import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import DealCountdown from "@/components/DealCountdown";
import Footer from "@/components/Footer";
import { ArrowRight, UsersIcon } from "@/components/Icons";
import NewsletterForm from "@/components/NewsletterForm";
import PageHero from "@/components/PageHero";
import { formatPrice } from "@/data/destinations";
import { formatDay, tours } from "@/data/tours";

export const metadata: Metadata = {
  title: "Hot deals",
  description:
    "Discounted tours, last seats on upcoming departures and early booking offers.",
};

const discounted = tours
  .filter((t) => t.oldPrice)
  .map((t) => ({ tour: t, off: Math.round((1 - t.price / t.oldPrice!) * 100) }))
  .sort((a, b) => b.off - a.off);

const lastSeats = tours
  .flatMap((t) => t.departures.map((d) => ({ tour: t, dep: d })))
  .filter((x) => x.dep.seatsLeft <= 5)
  .sort(
    (a, b) =>
      a.dep.seatsLeft - b.dep.seatsLeft ||
      a.dep.start.localeCompare(b.dep.start),
  );

const MAX_SEATS = 16;

export default function DealsPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=2400&q=80"
        alt="Overwater villa in the Maldives"
        kicker="Updated every Monday"
        title="HOT DEALS"
        text="Discounts on our most popular tours and the last seats on upcoming departures. This week's prices hold until Sunday night."
      />

      <section className="px-5 sm:px-8 lg:px-16">
        <div
          className="rise flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ animationDelay: "250ms" }}
        >
          <p className="text-lg text-white/80">This week&apos;s deals end in</p>
          <DealCountdown />
        </div>

        <h2 className="mt-16 font-display text-5xl lg:text-6xl">
          Biggest discounts
        </h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {discounted.map(({ tour, off }) => (
            <Link
              key={tour.slug}
              href={`/tours/${tour.slug}`}
              className="group relative h-[400px] overflow-hidden rounded-3xl"
            >
              <Image
                src={tour.image.replace("w=2400", "w=1000")}
                alt={`${tour.place}, ${tour.country}`}
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.9),rgba(0,0,0,0)_60%)]" />
              <span className="absolute left-5 top-5 rotate-[-6deg] rounded-xl bg-red-500 px-4 py-2 font-display text-4xl shadow-lg">
                −{off}%
              </span>
              <span className="absolute inset-x-6 bottom-6">
                <span className="block text-sm text-white/80">
                  {tour.country} · {tour.place} · {tour.nights} nights
                </span>
                <span className="block font-display text-[46px] leading-none">
                  {tour.title}
                </span>
                <span className="mt-3 flex items-end justify-between">
                  <span>
                    <s className="block text-white/55">
                      {formatPrice(tour.oldPrice!)}
                    </s>
                    <span className="text-3xl font-bold">
                      {formatPrice(tour.price)}
                    </span>
                    <span className="ml-2 text-sm text-emerald-300">
                      save {formatPrice(tour.oldPrice! - tour.price)}
                    </span>
                  </span>
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-400 text-ink-950 transition-transform group-hover:translate-x-1">
                    <ArrowRight />
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>

        <h2 className="mt-20 font-display text-5xl lg:text-6xl">Last seats</h2>
        <p className="mt-2 text-white/65">
          Departures that are almost full. Once they are gone, the next date is
          usually more expensive.
        </p>
        <ul className="mt-6 space-y-3">
          {lastSeats.map(({ tour, dep }) => (
            <li
              key={tour.slug + dep.start}
              className="glass grid grid-cols-[80px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-2xl p-3 sm:flex sm:gap-6 sm:pr-4"
            >
              <div className="relative h-14 w-20 flex-none overflow-hidden rounded-xl sm:h-16 sm:w-24">
                <Image
                  src={tour.image.replace("w=2400", "w=300")}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-3xl leading-none">
                  {tour.title}
                </p>
                <p className="text-sm text-white/65">
                  {tour.country} · {formatDay(dep.start)} –{" "}
                  {formatDay(dep.start, tour.nights)}
                </p>
              </div>
              <div className="col-span-2 flex items-center gap-4 sm:contents">
                <div className="flex-1 sm:w-40 sm:flex-none">
                  <p
                    className={`flex items-center gap-1.5 text-sm ${dep.seatsLeft <= 3 ? "text-red-300" : "text-amber-200"}`}
                  >
                    <UsersIcon width={15} height={15} /> {dep.seatsLeft}{" "}
                    {dep.seatsLeft === 1 ? "seat" : "seats"} left
                  </p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${dep.seatsLeft <= 3 ? "bg-red-400" : "bg-accent-400"}`}
                      style={{
                        width: `${100 - (dep.seatsLeft / MAX_SEATS) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <p className="text-right text-xl font-bold sm:w-24">
                  {formatPrice(dep.price)}
                </p>
                <Link
                  href={`/tours/${tour.slug}/book?date=${dep.start}`}
                  className="rounded-full bg-accent-400 px-5 py-3 text-sm font-bold text-ink-950 hover:bg-accent-300"
                >
                  Book
                </Link>
              </div>
            </li>
          ))}
        </ul>

        <div className="relative mt-20 overflow-hidden rounded-3xl">
          <Image
            src="https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=2000&q=80"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,15,.95)_0%,rgba(7,9,15,.7)_55%,rgba(7,9,15,.2)_100%)]" />
          <div className="relative grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-2 lg:p-14">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-400">
                Early booking
              </p>
              <h2 className="mt-2 font-display text-[44px] leading-none sm:text-5xl lg:text-7xl">
                Book 60 days ahead, save up to 15%
              </h2>
              <p className="mt-4 max-w-md text-white/75">
                Plan the spring holidays now and get the lowest prices on
                flights and hotels, with free cancellation up to 14 days before
                departure.
              </p>
              <Link
                href="/tours?sort=soonest"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-400 px-6 py-3.5 text-sm font-bold text-ink-950 hover:bg-accent-300"
              >
                Choose a tour <ArrowRight width={16} height={16} />
              </Link>
            </div>
            <div className="lg:self-end lg:justify-self-end">
              <p className="mb-3 font-semibold">Get the next deals first</p>
              <NewsletterForm />
              <p className="mt-2 pl-4 text-xs text-white/50">
                One email a week. Unsubscribe any time.
              </p>
            </div>
          </div>
        </div>
      </section>
      <div className="h-20" />
      <Footer />
    </>
  );
}
