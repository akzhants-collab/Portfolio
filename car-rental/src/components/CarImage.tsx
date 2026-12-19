"use client";

import Image from "next/image";
import { useState } from "react";
import type { Car } from "@/data/cars";
import { CarIcon } from "./Icons";

interface Props {
  car: Car;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** Car photo with a styled fallback if the remote image fails to load. */
export default function CarImage({ car, sizes, priority, className = "" }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br from-ink-800 to-ink-950 ${className}`}>
        <div className="text-center text-zinc-400">
          <CarIcon width={48} height={48} className="mx-auto text-accent-400" />
          <p className="mt-2 font-display text-sm text-white">{car.brand} {car.model}</p>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={car.image}
      alt={`${car.brand} ${car.model}`}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
