import type { Metadata } from "next";
import { Suspense } from "react";
import Catalog from "@/components/Catalog";
import { cars } from "@/data/cars";

export const metadata: Metadata = {
  title: "Our fleet",
  description: "Browse our fleet of economy, business, SUV and sports cars. Filter by brand, class and price.",
};

export default function CarsPage() {
  return (
    <>
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-600">Our fleet</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink-950 sm:text-5xl">
            Find the right car for your trip
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-500">
            {cars.length} hand-picked cars, from efficient city hybrids to weekend sports cars. Insurance, 24/7
            support and free cancellation included.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog />
        </Suspense>
      </section>
    </>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 lg:ml-[312px]">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-96 animate-pulse rounded-3xl bg-zinc-200/70" />
      ))}
    </div>
  );
}
