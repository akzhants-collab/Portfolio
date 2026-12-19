"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { destinations } from "@/data/destinations";
import { DEPARTURE_MONTHS, MAX_PRICE, MIN_PRICE, monthLabel } from "@/data/tours";
import { EMAIL_RE, PHONE_RE, makeRef } from "@/lib/booking";
import { saveLocal } from "@/lib/storage";
import { inputCls } from "./BookingWizard";
import { ArrowRight, CheckIcon } from "./Icons";
import PriceRange from "./PriceRange";

const NIGHTS = ["5–7 nights", "7–10 nights", "10–14 nights", "Flexible"];
const CONTACT = ["WhatsApp", "Telegram", "Phone call"];

type Errors = Partial<Record<"name" | "phone" | "email", string>>;

export default function RequestForm() {
  const params = useSearchParams();
  const fromTour = destinations.find((d) => d.slug === params.get("tour"));

  const [places, setPlaces] = useState<string[]>(fromTour ? [fromTour.slug] : []);
  const [month, setMonth] = useState("Flexible");
  const [nights, setNights] = useState(NIGHTS[1]);
  const [budget, setBudget] = useState<[number, number]>([MIN_PRICE, MAX_PRICE]);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [via, setVia] = useState(CONTACT[0]);
  const [comment, setComment] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const validate = (): Errors => {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = "Please tell us your name";
    if (!PHONE_RE.test(phone.trim())) e.phone = "Please enter a phone number, e.g. +7 701 123 45 67";
    if (email && !EMAIL_RE.test(email.trim())) e.email = "This email does not look right";
    return e;
  };
  const errors = tried ? validate() : {};

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(validate()).length) return;
    const ref = makeRef("WR");
    saveLocal("requests", { ref, places, month, nights, budget, adults, children, name, phone, email, via, comment });
    setSent(ref);
  };

  if (sent)
    return (
      <div className="glass rise self-start rounded-3xl p-8 text-center sm:p-12">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-400 text-ink-950">
          <CheckIcon width={40} height={40} strokeWidth={2.5} />
        </span>
        <h2 className="mt-6 font-display text-5xl">Request sent!</h2>
        <p className="mx-auto mt-3 max-w-md text-white/75">
          Thank you, {name.trim().split(" ")[0]}. Your request <b className="text-accent-400">{sent}</b> is with our
          travel experts. We will reach you via {via} within 15 minutes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/tours" className="rounded-full bg-accent-400 px-7 py-4 text-sm font-bold text-ink-950 hover:bg-accent-300">
            Browse tours meanwhile
          </Link>
          <Link href="/" className="rounded-full border-[1.5px] border-white/70 px-7 py-4 text-sm font-semibold hover:bg-white hover:text-ink-950">
            Back to home
          </Link>
        </div>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="glass rise space-y-7 self-start rounded-3xl p-5 sm:p-8" style={{ animationDelay: "150ms" }}>
      <Group title="Where would you like to go?">
        <div className="flex flex-wrap gap-2">
          {destinations.map((d) => (
            <Pill
              key={d.slug}
              on={places.includes(d.slug)}
              onClick={() => setPlaces((l) => (l.includes(d.slug) ? l.filter((x) => x !== d.slug) : [...l, d.slug]))}
            >
              {d.country} · {d.place}
            </Pill>
          ))}
          <Pill on={places.length === 0} onClick={() => setPlaces([])}>
            Not sure yet
          </Pill>
        </div>
      </Group>

      <div className="grid gap-7 sm:grid-cols-2">
        <Group title="When">
          <select value={month} onChange={(e) => setMonth(e.target.value)} className={`${inputCls()} bg-ink-900`}>
            <option>Flexible</option>
            {DEPARTURE_MONTHS.map((m) => (
              <option key={m}>{monthLabel(m)}</option>
            ))}
          </select>
        </Group>
        <Group title="How long">
          <select value={nights} onChange={(e) => setNights(e.target.value)} className={`${inputCls()} bg-ink-900`}>
            {NIGHTS.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </Group>
      </div>

      <div className="grid gap-7 sm:grid-cols-2">
        <Group title="Budget per person">
          <PriceRange min={MIN_PRICE} max={MAX_PRICE} value={budget} onChange={setBudget} />
        </Group>
        <Group title="Travelers">
          <div className="space-y-3">
            <Stepper label="Adults" value={adults} min={1} max={8} onChange={setAdults} />
            <Stepper label="Children" value={children} min={0} max={6} onChange={setChildren} />
          </div>
        </Group>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={errors.name}>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls(errors.name)} />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            type="tel"
            autoComplete="tel"
            placeholder="+7 701 123 45 67"
            className={inputCls(errors.phone)}
          />
        </Field>
        <Field label="Email (optional)" error={errors.email}>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={inputCls(errors.email)}
          />
        </Field>
        <div>
          <span className="mb-2 block text-sm text-white/75">Reach me via</span>
          <div className="flex flex-wrap gap-2">
            {CONTACT.map((c) => (
              <Pill key={c} on={via === c} onClick={() => setVia(c)}>
                {c}
              </Pill>
            ))}
          </div>
        </div>
      </div>

      <Field label="Anything else? (optional)">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Honeymoon, a beach with no waves for kids, a hotel with a gym…"
          className={`${inputCls()} h-auto resize-none py-3`}
        />
      </Field>

      <button
        type="submit"
        className="group flex w-full items-center justify-center gap-2 rounded-full bg-accent-400 py-4 font-bold text-ink-950 transition-colors hover:bg-accent-300"
      >
        Find me a tour
        <ArrowRight width={18} height={18} className="transition-transform group-hover:translate-x-1" />
      </button>
      <p className="text-center text-xs text-white/50">By sending the request you agree to the privacy policy.</p>
    </form>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/65">{title}</legend>
      {children}
    </fieldset>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-white/75">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-[13px] text-red-300">{error}</span>}
    </label>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${
        on ? "border-accent-400 bg-accent-400 font-semibold text-ink-950" : "border-white/15 text-white/85 hover:border-white/40"
      }`}
    >
      {children}
    </button>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const btn = "grid h-9 w-9 place-items-center rounded-full border border-white/20 hover:border-accent-400 disabled:opacity-30";
  return (
    <div className="flex items-center justify-between text-sm">
      {label}
      <div className="flex items-center gap-4">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={btn}>
          −
        </button>
        <b className="w-4 text-center">{value}</b>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={btn}>
          +
        </button>
      </div>
    </div>
  );
}
