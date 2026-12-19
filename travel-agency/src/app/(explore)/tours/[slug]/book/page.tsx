import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BookingWizard from "@/components/BookingWizard";
import { getTour, tours } from "@/data/tours";

export function generateStaticParams() {
  return tours.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tours/[slug]/book">): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTour(slug);
  return { title: tour ? `Book ${tour.title}` : "Tour not found", robots: { index: false } };
}

export default async function BookPage({ params }: PageProps<"/tours/[slug]/book">) {
  const { slug } = await params;
  const tour = getTour(slug);
  if (!tour) notFound();

  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <BookingWizard tour={tour} />
    </Suspense>
  );
}
