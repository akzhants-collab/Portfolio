import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { SHOWCASE } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Contacts",
  description: "Call, write in WhatsApp or Telegram, or visit our office. We answer every day from 9:00 to 21:00.",
};

const CARDS = [
  { label: "Phone", value: SHOWCASE ? "Demo number" : "+7 727 300 40 50", note: "Every day, 9:00 – 21:00" },
  { label: "Email", value: SHOWCASE ? "Demo inbox" : "hello@wayfare.travel", note: "We reply within 2 hours" },
  { label: "Office", value: "Abay Ave 10, Almaty", note: "Mon – Sat, 10:00 – 19:00" },
  { label: "On a trip?", value: SHOWCASE ? "Demo line" : "+7 701 300 40 50", note: "24/7 line for travelers" },
];

const MESSENGERS = [
  { name: "WhatsApp", color: "bg-emerald-500" },
  { name: "Telegram", color: "bg-sky-500" },
  { name: "Instagram", color: "bg-gradient-to-br from-fuchsia-500 to-orange-400" },
];

const FAQ = [
  ["Are flights included in the price?", "Yes. Every tour price includes return flights from Almaty, airport transfers, the hotel, travel insurance and the excursions listed on the tour page."],
  ["Can I change the dates or the hotel?", "Of course. Choose another hotel or room when you book, or tell your manager. Date changes are free up to 21 days before departure."],
  ["How do I pay?", "You can pay a 20% deposit and the rest 14 days before departure, pay in full and get 3% off, or pay in cash or by card at our office."],
  ["What if I need to cancel?", "Cancellation is free up to 14 days before departure. After that, we return everything the airline and the hotel give back."],
  ["Do you help with visas?", "Yes. Your manager sends a checklist of documents for your destination and can apply for the visa for you."],
];

export default function ContactsPage() {
  return (
    <>
      <PageHero
        image="https://images.unsplash.com/photo-1531572753322-ad063cecc140?auto=format&fit=crop&w=2400&q=80"
        alt="St. Peter's Square in Rome from above"
        kicker="We answer every day"
        title="CONTACTS"
      />

      <section className="px-5 sm:px-8 lg:px-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c, i) => (
            <div key={c.label} className="glass rise rounded-3xl p-6" style={{ animationDelay: `${150 + i * 80}ms` }}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-400">{c.label}</p>
              <p className="mt-2 text-lg font-semibold">{c.value}</p>
              <p className="text-sm text-white/60">{c.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Stylised map of the office */}
          <div className="relative min-h-[420px] overflow-hidden rounded-3xl border border-white/10 bg-ink-900">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:44px_44px]" />
            <div className="absolute left-[-10%] top-[38%] h-10 w-[120%] -rotate-12 bg-white/10" />
            <div className="absolute left-[55%] top-[-10%] h-[120%] w-8 rotate-6 bg-white/10" />
            <div className="absolute left-[8%] top-[64%] h-6 w-[90%] rotate-3 bg-white/5" />
            <div className="absolute left-[18%] top-[10%] h-24 w-32 rounded-2xl bg-emerald-400/10" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
              <span className="absolute left-1/2 top-full h-4 w-10 -translate-x-1/2 rounded-full bg-black/50 blur-sm" />
              <span className="relative grid h-14 w-14 animate-bounce place-items-center rounded-full rounded-br-none bg-accent-400 font-display text-2xl text-ink-950 [animation-duration:2s]">
                W
              </span>
            </div>
            <div className="glass absolute bottom-5 left-5 right-5 rounded-2xl p-4 sm:right-auto">
              <p className="font-semibold">Wayfare office</p>
              <p className="text-sm text-white/65">Abay Ave 10, 2nd floor · 5 min from Almaly metro</p>
            </div>
          </div>
          <ContactForm />
        </div>

        {!SHOWCASE && <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="mr-2 text-white/70">Or message us:</span>
          {MESSENGERS.map((m) => (
            <span key={m.name} className={`rounded-full px-5 py-3 text-sm font-semibold ${m.color}`}>
              {m.name}
            </span>
          ))}
        </div>}

        <h2 id="faq" className="mt-20 scroll-mt-24 font-display text-5xl lg:text-6xl">
          Questions and answers
        </h2>
        <div className="mt-6 max-w-4xl space-y-3 pb-20">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0} className="glass group rounded-2xl px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {q}
                <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/10 text-lg transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-white/70">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
