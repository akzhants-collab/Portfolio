import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import { ArrowRight, StarIcon } from "@/components/Icons";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "About us",
  description: "A small team of travel experts who test every hotel and excursion in person before we sell it.",
};

const STATS = [
  ["12k+", "happy travelers"],
  ["8", "countries"],
  ["4.9", "average rating"],
  ["24/7", "support on the trip"],
];

const VALUES = [
  { n: "01", title: "We go there first", text: "Every hotel and excursion is tested by our team before it appears on the site." },
  { n: "02", title: "One price, no surprises", text: "Flights, transfers, taxes and insurance are included in the price you see." },
  { n: "03", title: "A real person 24/7", text: "Your personal manager answers in WhatsApp or Telegram any time during the trip." },
];

const TEAM = [
  { name: "Aliya Nurlanova", role: "Founder, Asia expert", color: "bg-amber-400" },
  { name: "Marco Bellini", role: "Europe and Turkey", color: "bg-sky-400" },
  { name: "Dana Sergazina", role: "Beach holidays", color: "bg-emerald-400" },
  { name: "Timur Akhmetov", role: "Customer care", color: "bg-rose-400" },
];

const REVIEWS = [
  { name: "Aigerim S.", tour: "Phu Quoc Island", text: "Everything was taken care of, from the airport to the island tour. The hotel was even better than in the photos." },
  { name: "Ruslan K.", tour: "Cappadocia Skies", text: "The balloon flight at sunrise is the best thing I have ever done. Thank you for the perfect timing and the cave hotel!" },
  { name: "Madina T.", tour: "Maldives Escape", text: "Our honeymoon was a dream. The manager answered at 2 a.m. when our flight was late and rebooked the seaplane." },
];

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("");

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1641128324972-af3212f0f6bd?auto=format&fit=crop&w=2400&q=80"
        alt="Hot air balloons over Cappadocia"
        kicker="Since 2014"
        title="WE PLAN TRIPS WE WOULD TAKE"
      />

      <section className="grid gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-16">
        <div className="rise" style={{ animationDelay: "200ms" }}>
          <p className="text-xl leading-relaxed text-white/85">
            Wayfare started with two friends and a shared spreadsheet of the best places we had found while travelling. Today we
            are a team of twenty, but the idea is the same: only sell trips we would happily take ourselves.
          </p>
          <p className="mt-5 leading-relaxed text-white/65">
            We work directly with hotels and local guides in every country, so we can offer fair prices and change plans quickly
            when something goes wrong. Each tour is a ready route with flights, hotels and excursions, and every detail can be
            changed for you.
          </p>
          <Link
            href="/tours"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent-400 px-6 py-3.5 text-sm font-bold text-ink-950 hover:bg-accent-300"
          >
            See our tours <ArrowRight width={16} height={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative h-72 overflow-hidden rounded-3xl lg:h-96">
            <Image
              src="https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80"
              alt="Rice terraces in Bali"
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative mt-12 h-72 overflow-hidden rounded-3xl lg:h-96">
            <Image
              src="https://images.unsplash.com/photo-1525874684015-58379d421a52?auto=format&fit=crop&w=800&q=80"
              alt="Trevi Fountain in Rome"
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-5 mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/10 sm:mx-8 lg:mx-16 lg:grid-cols-4">
        {STATS.map(([v, l]) => (
          <div key={l} className="bg-ink-900 px-6 py-10 text-center">
            <p className="font-display text-6xl text-accent-400 lg:text-7xl">{v}</p>
            <p className="mt-1 text-sm text-white/65">{l}</p>
          </div>
        ))}
      </section>

      <section className="px-5 pt-20 sm:px-8 lg:px-16">
        <h2 className="font-display text-5xl lg:text-6xl">What we promise</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.n} className="glass rounded-3xl p-7">
              <p className="font-display text-5xl text-white/15">{v.n}</p>
              <h3 className="mt-3 text-xl font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pt-20 sm:px-8 lg:px-16">
        <h2 className="font-display text-5xl lg:text-6xl">The team</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {TEAM.map((p) => (
            <div key={p.name} className="glass rounded-3xl p-6 text-center">
              <span className={`mx-auto grid h-24 w-24 place-items-center rounded-full font-display text-4xl text-ink-950 ${p.color}`}>
                {initials(p.name)}
              </span>
              <p className="mt-4 font-semibold">{p.name}</p>
              <p className="text-sm text-white/60">{p.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-20 pt-20 sm:px-8 lg:px-16">
        <h2 className="font-display text-5xl lg:text-6xl">Travelers say</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="glass flex flex-col rounded-3xl p-7">
              <div className="flex gap-1 text-accent-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon key={i} width={16} height={16} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 leading-relaxed text-white/85">“{r.text}”</blockquote>
              <figcaption className="mt-5 text-sm">
                <b>{r.name}</b> <span className="text-white/55">· {r.tour}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
