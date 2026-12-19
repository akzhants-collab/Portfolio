import Link from "next/link";
import type { Car } from "@/data/cars";
import CarImage from "./CarImage";
import { ArrowRightIcon, FuelIcon, GearIcon, SeatIcon, StarIcon } from "./Icons";

export default function CarCard({ car, priority }: { car: Car; priority?: boolean }) {
  return (
    <Link
      href={`/cars/${car.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/10"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
        <CarImage
          car={car}
          priority={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          className="transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-900 backdrop-blur">
          {car.carClass}
        </span>
        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-ink-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          <StarIcon width={12} height={12} className="text-accent-400" /> {car.rating.toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{car.brand}</p>
        <h3 className="mt-1 font-display text-lg font-semibold text-ink-950">{car.model}</h3>

        <ul className="mt-4 grid grid-cols-3 gap-2 text-[13px] text-zinc-500 [&>li]:whitespace-nowrap [&_svg]:shrink-0">
          <li className="flex items-center gap-1.5"><SeatIcon width={16} height={16} /> {car.seats} seats</li>
          <li className="flex items-center gap-1.5"><GearIcon width={16} height={16} /> {car.transmission}</li>
          <li className="flex items-center gap-1.5"><FuelIcon width={16} height={16} /> {car.fuel}</li>
        </ul>

        <div className="mt-5 flex items-end justify-between border-t border-zinc-100 pt-4">
          <p>
            <span className="font-display text-2xl font-bold text-ink-950">${car.pricePerDay}</span>
            <span className="text-sm text-zinc-500"> / day</span>
          </p>
          <span className="flex items-center gap-1 text-sm font-semibold text-ink-950 transition group-hover:gap-2">
            Details <ArrowRightIcon width={16} height={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
