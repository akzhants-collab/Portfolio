import type { Metadata } from "next";
import DestinationGrid from "@/components/DestinationGrid";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { destinations } from "@/data/destinations";

export const metadata: Metadata = {
  title: "Destinations",
  description: `${destinations.length} countries we fly to: the best time to travel, flight time and weather for each destination.`,
};

export default function DestinationsPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1504214208698-ea1916a2195a?auto=format&fit=crop&w=2400&q=80"
        alt="Longtail boat in a lagoon of the Phi Phi islands"
        kicker={`${destinations.length} countries · 3 continents`}
        title="WHERE WE FLY"
        text="Every destination is checked by our team in person. Pick a season to see where the weather is best right then."
      />
      <section className="px-5 pb-20 sm:px-8 lg:px-16">
        <DestinationGrid />
      </section>
      <Footer />
    </>
  );
}
