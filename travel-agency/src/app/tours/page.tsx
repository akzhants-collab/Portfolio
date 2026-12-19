import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import TourCatalog from "@/components/TourCatalog";
import { COUNTRIES, tours } from "@/data/tours";

export const metadata: Metadata = {
  title: "All tours",
  description: `Browse ${tours.length} tours to ${COUNTRIES.join(", ")}. Filter by country, holiday type, departure month, duration and price.`,
};

export default function ToursPage() {
  return (
    <>
      <section className="relative flex h-[400px] items-end overflow-hidden lg:h-[440px]">
        <Image
          src="https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=2400&q=80"
          alt="Overwater villas in the Maldives"
          fill
          preload
          sizes="100vw"
          className="kenburns object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#07090f_0%,rgba(7,9,15,.55)_45%,rgba(7,9,15,.35)_100%)]" />
        <div className="relative w-full px-5 pb-20 sm:px-8 lg:px-16">
          <p className="rise flex items-center gap-3 text-lg">
            <span className="h-[3px] w-8 bg-white" />
            {tours.length} tours · {COUNTRIES.length} countries
          </p>
          <h1 className="rise mt-2 font-display text-[64px] leading-[0.9] sm:text-[96px]" style={{ animationDelay: "90ms" }}>
            FIND YOUR NEXT TRIP
          </h1>
        </div>
      </section>
      <section className="px-5 pb-20 sm:px-8 lg:px-16">
        <Suspense fallback={<CatalogSkeleton />}>
          <TourCatalog />
        </Suspense>
      </section>
      <Footer />
    </>
  );
}

function CatalogSkeleton() {
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:ml-[320px] xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-[440px] animate-pulse rounded-3xl bg-white/5" />
      ))}
    </div>
  );
}
