import Link from "next/link";
import { SHOWCASE } from "@/lib/showcase";
import Logo from "./Logo";

const columns = [
  {
    title: "Travel",
    links: [
      ["Destinations", "/destinations"],
      ["All tours", "/tours"],
      ["Hot deals", "/deals"],
      ["Tour request", "/request"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", "/about"],
      ["Contacts", "/contacts"],
      ["FAQ", "/contacts#faq"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-ink-950 px-5 pb-8 pt-14 sm:px-8 lg:px-16">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Hand-picked tours with flights, hotels and excursions in one booking. Support 24/7 during your trip.
          </p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">{c.title}</p>
            <ul className="space-y-2.5 text-sm">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-white/80 hover:text-accent-400">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="text-sm">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">Contact</p>
          {!SHOWCASE && <p className="text-white/80">+7 727 300 40 50</p>}
          {!SHOWCASE && <p className="mt-1.5 text-white/80">hello@wayfare.travel</p>}
          <p className="mt-1.5 text-white/60">Every day, 9:00 – 21:00</p>
        </div>
      </div>
      <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/45">
        <p>© 2026 Wayfare Travel. Demo project, prices and contacts are examples.</p>
        <p>Photos: Unsplash</p>
      </div>
    </footer>
  );
}
