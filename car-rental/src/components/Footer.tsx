import Link from "next/link";
import { SHOWCASE } from "@/lib/showcase";
import Logo from "./Logo";
import { CAR_CLASSES } from "@/data/cars";

export default function Footer() {
  return (
    <footer className="bg-ink-950 text-zinc-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Premium car rental with transparent pricing, free cancellation up to 48 hours and 24/7 roadside support.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Fleet</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {CAR_CLASSES.map((c) => (
              <li key={c}>
                <Link href={`/cars?class=${c}`} className="hover:text-white">{c} cars</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Company</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/#how-it-works" className="hover:text-white">How it works</Link></li>
            <li><Link href="/#faq" className="hover:text-white">FAQ</Link></li>
            <li><Link href="/cars" className="hover:text-white">All cars</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {!SHOWCASE && <li>+1 555 014 2020</li>}
            {!SHOWCASE && <li>hello@velora.example</li>}
            <li>Open daily, 7:00 – 23:00</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs sm:px-6 lg:px-8">
          © 2026 Velora. Demo project — no real bookings are made.
        </p>
      </div>
    </footer>
  );
}
