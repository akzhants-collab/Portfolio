import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/data/destinations";
import { formatDay, nextDeparture, type Tour } from "@/data/tours";
import { ArrowRight, CalendarIcon, MoonIcon, StarIcon } from "./Icons";

export default function TourCard({ tour, priority = false }: { tour: Tour; priority?: boolean }) {
  const next = nextDeparture(tour);
  const discount = tour.oldPrice ? Math.round((1 - tour.price / tour.oldPrice) * 100) : 0;

  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-900 transition duration-300 hover:-translate-y-1 hover:border-accent-400/60 hover:shadow-[0_24px_50px_rgba(0,0,0,.5)]"
    >
      <div className="relative h-60 overflow-hidden">
        <Image
          src={tour.image.replace("w=2400", "w=900")}
          alt={`${tour.place}, ${tour.country}`}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          loading={priority ? "eager" : "lazy"}
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(13,17,27,1)_0%,rgba(13,17,27,0)_55%)]" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {tour.types.map((t) => (
            <span key={t} className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
              {t}
            </span>
          ))}
        </div>
        {discount > 0 && (
          <span className="absolute right-4 top-4 rounded-md bg-red-500 px-2 py-1 text-xs font-bold">−{discount}%</span>
        )}
        <div className="absolute inset-x-5 bottom-3">
          <p className="text-[13px] text-white/80">
            {tour.country} · {tour.place}
          </p>
          <h3 className="font-display text-[38px] leading-none">{tour.title}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-white/70">
          <span className="flex items-center gap-1.5">
            <MoonIcon width={15} height={15} /> {tour.nights} nights
          </span>
          <span className="flex items-center gap-1.5">
            <StarIcon width={14} height={14} className="text-accent-400" /> {tour.rating.toFixed(1)} ({tour.reviews})
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarIcon width={15} height={15} /> next {formatDay(next.start)}
          </span>
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-white/60">{tour.description}</p>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="text-xs text-white/55">per person from</p>
            <p className="flex items-baseline gap-2">
              <span className="text-[26px] font-bold leading-tight">{formatPrice(tour.price)}</span>
              {tour.oldPrice && <s className="text-sm text-white/45">{formatPrice(tour.oldPrice)}</s>}
            </p>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/10 transition-colors group-hover:bg-accent-400 group-hover:text-ink-950">
            <ArrowRight />
          </span>
        </div>
      </div>
    </Link>
  );
}
