import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Departures from "@/components/Departures";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import {
  BedIcon,
  CheckIcon,
  MealIcon,
  PlaneIcon,
  StarIcon,
  UsersIcon,
} from "@/components/Icons";
import { formatPrice } from "@/data/destinations";
import { getTour, tours } from "@/data/tours";

export function generateStaticParams() {
  return tours.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/tours/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) return { title: "Tour not found" };
  return {
    title: `${tour.title} — ${tour.nights} nights in ${tour.place}, ${tour.country}`,
    description: `${tour.nights} nights from ${formatPrice(tour.price)} per person. ${tour.description}`,
    openGraph: { images: [tour.image] },
  };
}

const delay = (i: number) => ({ animationDelay: `${150 + i * 80}ms` });

export default async function TourPage({ params }: PageProps<"/tours/[slug]">) {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) notFound();

  const discount = tour.oldPrice
    ? Math.round((1 - tour.price / tour.oldPrice) * 100)
    : 0;
  const chips = [
    { icon: PlaneIcon, text: "Flight included" },
    { icon: BedIcon, text: `${"★".repeat(tour.hotel.stars)} Hotel` },
    { icon: MealIcon, text: tour.meals },
    { icon: UsersIcon, text: "Guide in English" },
  ];

  return (
    <>
      <article className="px-5 pb-16 pt-[180px] sm:px-8 lg:px-16 lg:pt-[216px]">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-20">
          <div className="min-w-0">
            <p
              className="rise flex items-center gap-3 text-lg sm:text-xl"
              style={delay(0)}
            >
              <span className="h-[3px] w-8 bg-white" />
              {tour.country} · {tour.place} · {tour.nights} nights
            </p>
            <h1
              className="rise mb-5 mt-3 font-display text-[64px] leading-[0.9] sm:text-[84px] lg:text-[104px]"
              style={delay(1)}
            >
              {tour.title.toUpperCase()}
            </h1>

            <div className="rise flex flex-wrap gap-2.5" style={delay(2)}>
              {discount > 0 && (
                <span className="rounded-full bg-accent-400 px-3.5 py-2 text-[13px] font-bold text-ink-950">
                  −{discount}% early booking
                </span>
              )}
              {chips.map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[13px]"
                >
                  <Icon width={15} height={15} className="text-accent-400" />
                  {text}
                </span>
              ))}
              <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[13px]">
                <StarIcon width={14} height={14} className="text-accent-400" />
                {tour.rating.toFixed(1)} ({tour.reviews} reviews)
              </span>
            </div>

            <p
              className="rise mt-6 max-w-[660px] text-[15px] leading-[1.7] text-white/85"
              style={delay(3)}
            >
              {tour.summary}
            </p>

            <ul
              className="rise mt-6 grid max-w-[680px] gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2"
              style={delay(4)}
            >
              {tour.included.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckIcon
                    width={17}
                    height={17}
                    className="mt-px flex-none text-accent-400"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <div className="rise mt-8" style={delay(5)}>
              <Departures
                slug={tour.slug}
                departures={tour.departures}
                nights={tour.nights}
              />
            </div>
          </div>

          <aside className="rise space-y-3.5" style={delay(3)}>
            <h2 className="flex items-baseline justify-between text-[17px] font-semibold">
              Gallery{" "}
              <span className="text-[13px] font-normal text-white/60">
                Tap to enlarge
              </span>
            </h2>
            <Gallery photos={tour.gallery} />
            <div className="glass flex items-center gap-4 rounded-2xl p-3.5">
              <div className="relative h-16 w-[84px] flex-none overflow-hidden rounded-xl">
                <Image
                  src={tour.hotel.image}
                  alt={tour.hotel.name}
                  fill
                  sizes="84px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {tour.hotel.name}{" "}
                  <span className="text-accent-400">
                    {"★".repeat(tour.hotel.stars)}
                  </span>
                </p>
                <p className="text-xs text-white/65">
                  {tour.meals} · {tour.hotel.note}
                </p>
                <p className="text-[13px] text-accent-400">
                  {tour.hotel.score.toFixed(1)} Excellent
                </p>
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-20" aria-labelledby="itinerary">
          <h2 id="itinerary" className="font-display text-5xl lg:text-6xl">
            Day by day
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tour.itinerary.map((day, i) => (
              <li key={day.days} className="glass relative rounded-2xl p-6">
                <span className="font-display text-5xl leading-none text-white/15">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent-400">
                  {day.days}
                </p>
                <h3 className="mt-1 text-lg font-semibold">{day.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">
                  {day.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="glass mt-16 flex flex-col items-start gap-6 rounded-3xl p-8 lg:flex-row lg:items-center lg:p-10">
          <div>
            <h2 className="font-display text-4xl lg:text-5xl">
              Not sure about the dates?
            </h2>
            <p className="mt-2 max-w-xl text-white/75">
              Leave a request and a travel expert will call you back within 15
              minutes to put together the trip for you.
            </p>
          </div>
          <Link
            href={`/request?tour=${tour.slug}`}
            className="rounded-full bg-accent-400 px-8 py-4 text-sm font-bold text-ink-950 transition-colors hover:bg-accent-300 lg:ml-auto"
          >
            Leave a request
          </Link>
        </section>
      </article>
      <Footer />
    </>
  );
}
