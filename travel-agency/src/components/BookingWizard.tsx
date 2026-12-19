"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/data/destinations";
import { formatDay, type Tour } from "@/data/tours";
import {
  ADDONS,
  DEPARTURE_CITIES,
  EMAIL_RE,
  PHONE_RE,
  ROOMS,
  hotelOptions,
  makeRef,
  mealOptions,
  priceBreakdown,
  type AddonId,
  type HotelOption,
  type RoomId,
} from "@/lib/booking";
import { saveLocal } from "@/lib/storage";
import { ArrowRight, CheckIcon, ChevronLeft, ChevronRight } from "./Icons";

const STEPS = ["Tour", "Dates & travelers", "Hotel & extras", "Contacts", "Confirmation"];
const MESSENGERS = ["WhatsApp", "Telegram", "Phone call", "Email"];
const PAYMENTS = [
  { id: "deposit", label: "20% deposit now", note: "The rest 14 days before departure" },
  { id: "full", label: "Pay in full", note: "Extra 3% off the total" },
  { id: "office", label: "Pay at our office", note: "Within 3 days, booking is held" },
];
const LOCK_SECONDS = 15 * 60;
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface Contacts {
  name: string;
  phone: string;
  email: string;
  messenger: string;
  comment: string;
  payment: string;
  agree: boolean;
}
type Errors = Partial<Record<"name" | "phone" | "email" | "agree", string>>;

const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export default function BookingWizard({ tour }: { tour: Tour }) {
  const params = useSearchParams();
  const hotels = useMemo(() => hotelOptions(tour), [tour]);
  const meals = useMemo(() => mealOptions(tour), [tour]);

  const [step, setStep] = useState(1);
  const [depIndex, setDepIndex] = useState(() => {
    const i = tour.departures.findIndex((d) => d.start === params.get("date"));
    return i >= 0 ? i : 0;
  });
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [city, setCity] = useState(DEPARTURE_CITIES[0]);
  const [hotel, setHotel] = useState<HotelOption>(hotels[1]);
  const [room, setRoom] = useState<RoomId>("standard");
  const [meal, setMeal] = useState(0);
  const [addons, setAddons] = useState<AddonId[]>([]);
  const [contacts, setContacts] = useState<Contacts>({
    name: "",
    phone: "",
    email: "",
    messenger: "WhatsApp",
    comment: "",
    payment: "deposit",
    agree: false,
  });
  const [tried, setTried] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(LOCK_SECONDS);

  const departure = tour.departures[depIndex];
  const price = priceBreakdown(tour, { departure, adults, children, hotel, room, meal, addons });
  const payFull = contacts.payment === "full";
  const total = payFull ? Math.round(price.total * 0.97) : price.total;

  useEffect(() => {
    if (reference) return;
    const id = window.setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : LOCK_SECONDS)), 1000);
    return () => window.clearInterval(id);
  }, [reference]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (contacts.name.trim().length < 2) e.name = "Please enter the full name of the lead traveler";
    if (!PHONE_RE.test(contacts.phone.trim())) e.phone = "Please enter a phone number, e.g. +7 701 123 45 67";
    if (contacts.email && !EMAIL_RE.test(contacts.email.trim())) e.email = "This email does not look right";
    if (!contacts.agree) e.agree = "Please accept the booking terms";
    return e;
  };
  const errors = tried ? validate() : {};

  const next = () => {
    if (step < 3) return setStep(step + 1);
    setTried(true);
    if (Object.keys(validate()).length) return;
    const ref = makeRef();
    saveLocal("bookings", {
      ref,
      tour: tour.slug,
      start: departure.start,
      adults,
      children,
      city,
      hotel: hotel.id,
      room,
      meal: price.meal.label,
      addons,
      total,
      contacts,
    });
    setReference(ref);
    setStep(4);
  };

  const set = <K extends keyof Contacts>(k: K, v: Contacts[K]) => setContacts((c) => ({ ...c, [k]: v }));
  const end = addDays(departure.start, tour.nights);
  const done = step === 4;

  return (
    <div className="px-5 pb-28 pt-[96px] sm:px-8 lg:px-16 lg:pb-16 lg:pt-[112px]">
      {/* Stepper */}
      <ol className="rise flex items-center gap-2 overflow-x-auto pb-2 text-sm [scrollbar-width:none] lg:gap-3.5">
        {STEPS.map((label, i) => {
          const state = i < step || done ? "done" : i === step ? "current" : "next";
          return (
            <li key={label} className="flex flex-none items-center gap-2 lg:flex-1 lg:gap-3.5">
              <span className={`flex items-center gap-2.5 ${state === "next" ? "opacity-50" : ""}`}>
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full border-[1.5px] text-[13px] font-bold ${
                    state === "done"
                      ? "border-accent-400 bg-accent-400 text-ink-950"
                      : state === "current"
                        ? "border-accent-400 text-accent-400"
                        : "border-white"
                  }`}
                >
                  {state === "done" ? <CheckIcon width={15} height={15} /> : i + 1}
                </span>
                <span className={state === "current" ? "font-semibold" : "hidden sm:inline"}>{label}</span>
              </span>
              {i < STEPS.length - 1 && <span className="h-px w-6 bg-white/20 lg:w-auto lg:flex-1" />}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-8">
        <div key={step} className="glass rise rounded-3xl p-5 sm:p-8" style={{ animationDelay: "120ms" }}>
          {step === 1 && (
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <SectionTitle>Choose your dates</SectionTitle>
                <Calendar tour={tour} selected={depIndex} onSelect={setDepIndex} />
              </div>
              <div>
                <SectionTitle>Travelers</SectionTitle>
                <Counter label="Adults" note="18+ years" value={adults} min={1} max={8} onChange={setAdults} />
                <Counter
                  label="Children"
                  note="2–17 years, −30%"
                  value={children}
                  min={0}
                  max={6}
                  onChange={setChildren}
                />
                <label className="flex items-center justify-between gap-4 border-b border-white/15 py-4 text-sm">
                  Departure city
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="rounded-xl border border-white/15 bg-ink-900 px-3 py-2 font-semibold outline-none focus:border-accent-400"
                  >
                    {DEPARTURE_CITIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <p className="mt-5 rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-white/75">
                  <b className="text-white">
                    {formatDay(departure.start)} – {formatDay(end)}, {tour.nights} nights.
                  </b>{" "}
                  Flights from {city.split(" ")[0]} are included. {departure.seatsLeft <= 4 ? `Only ${departure.seatsLeft}` : departure.seatsLeft} seats
                  left on this date.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-9">
              <div>
                <SectionTitle>Hotel</SectionTitle>
                <div className="grid gap-3 sm:grid-cols-3">
                  {hotels.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      aria-pressed={hotel.id === h.id}
                      onClick={() => setHotel(h)}
                      className={`overflow-hidden rounded-2xl border text-left transition-colors ${
                        hotel.id === h.id ? "border-2 border-accent-400" : "border-white/15 hover:border-white/40"
                      }`}
                    >
                      <span className="relative block h-24">
                        <Image src={h.image} alt="" fill sizes="260px" className="object-cover" />
                      </span>
                      <span className="block p-3">
                        <b className="block text-sm">{h.label}</b>
                        <span className="block text-xs text-white/60">{h.note}</span>
                        <span className="mt-1 block text-[13px] font-semibold text-accent-400">
                          {h.delta === 0 ? "Included" : `${h.delta > 0 ? "+" : "−"}${formatPrice(Math.abs(h.delta))} / person`}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <SectionTitle>Room</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {ROOMS.map((r) => (
                    <Pill key={r.id} on={room === r.id} onClick={() => setRoom(r.id)}>
                      {r.label}
                      {r.perNight > 0 && <span className="opacity-70"> +${r.perNight}/night</span>}
                    </Pill>
                  ))}
                </div>
              </div>
              <div>
                <SectionTitle>Meal plan</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {meals.map((m, i) => (
                    <Pill key={m.label} on={meal === i} onClick={() => setMeal(i)}>
                      {m.label}
                      <span className="opacity-70">{m.perNight ? ` +$${m.perNight}/night` : " · included"}</span>
                    </Pill>
                  ))}
                </div>
              </div>
              <div>
                <SectionTitle>Add-ons</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {ADDONS.map((a) => {
                    const on = addons.includes(a.id);
                    return (
                      <Pill
                        key={a.id}
                        on={on}
                        onClick={() => setAddons((l) => (on ? l.filter((x) => x !== a.id) : [...l, a.id]))}
                      >
                        {on && <CheckIcon width={14} height={14} className="-ml-1 mr-1 inline" />}
                        {a.label}
                        <span className="opacity-70">
                          {" "}
                          +${a.price}
                          {a.per === "traveler" ? "/person" : ""}
                        </span>
                      </Pill>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
              id="contacts"
              className="space-y-6"
            >
              <SectionTitle>Lead traveler</SectionTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.name}>
                  <input
                    value={contacts.name}
                    onChange={(e) => set("name", e.target.value)}
                    autoComplete="name"
                    placeholder="As in the passport"
                    className={inputCls(errors.name)}
                  />
                </Field>
                <Field label="Phone" error={errors.phone}>
                  <input
                    value={contacts.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+7 701 123 45 67"
                    className={inputCls(errors.phone)}
                  />
                </Field>
                <Field label="Email (optional)" error={errors.email}>
                  <input
                    value={contacts.email}
                    onChange={(e) => set("email", e.target.value)}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputCls(errors.email)}
                  />
                </Field>
                <div>
                  <p className="mb-2 text-sm text-white/75">Contact me via</p>
                  <div className="flex flex-wrap gap-2">
                    {MESSENGERS.map((m) => (
                      <Pill key={m} on={contacts.messenger === m} onClick={() => set("messenger", m)}>
                        {m}
                      </Pill>
                    ))}
                  </div>
                </div>
              </div>
              <Field label="Wishes (optional)">
                <textarea
                  value={contacts.comment}
                  onChange={(e) => set("comment", e.target.value)}
                  rows={3}
                  placeholder="Twin beds, a birthday on the trip, dietary needs…"
                  className={`${inputCls()} h-auto resize-none py-3`}
                />
              </Field>
              <div>
                <SectionTitle>Payment</SectionTitle>
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Payment">
                  {PAYMENTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={contacts.payment === p.id}
                      onClick={() => set("payment", p.id)}
                      className={`rounded-2xl border p-4 text-left text-sm transition-colors ${
                        contacts.payment === p.id ? "border-2 border-accent-400 bg-accent-400/10" : "border-white/15 hover:border-white/40"
                      }`}
                    >
                      <b className="block">{p.label}</b>
                      <span className="text-xs text-white/60">{p.note}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-white/80">
                  <input
                    type="checkbox"
                    checked={contacts.agree}
                    onChange={(e) => set("agree", e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#f2b33d]"
                  />
                  I accept the booking terms and the privacy policy. Free cancellation up to 14 days before departure.
                </label>
                {errors.agree && <p className="mt-1.5 text-[13px] text-red-300">{errors.agree}</p>}
              </div>
            </form>
          )}

          {done && reference && (
            <div className="py-4 text-center sm:py-8">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-400 text-ink-950">
                <CheckIcon width={40} height={40} strokeWidth={2.5} />
              </span>
              <h2 className="mt-6 font-display text-5xl sm:text-6xl">You are going to {tour.place}!</h2>
              <p className="mx-auto mt-3 max-w-lg text-white/75">
                Booking <b className="text-accent-400">{reference}</b> is confirmed. We have sent the details to{" "}
                {contacts.messenger === "Email" && contacts.email ? contacts.email : `your ${contacts.messenger}`}, and a
                travel expert will contact you within 1 hour.
              </p>
              <ol className="mx-auto mt-8 grid max-w-2xl gap-3 text-left text-sm sm:grid-cols-3">
                {[
                  ["Today", "A manager confirms flights and hotel"],
                  [`By ${formatDay(addDays(departure.start, -14))}`, payFull ? "Tickets and vouchers arrive" : "Pay the rest of the price"],
                  [formatDay(departure.start), `Flight from ${city.split(" ")[0]}`],
                ].map(([when, what]) => (
                  <li key={when} className="rounded-2xl bg-white/5 p-4">
                    <b className="block text-accent-400">{when}</b>
                    {what}
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/tours" className="rounded-full bg-accent-400 px-7 py-4 text-sm font-bold text-ink-950 hover:bg-accent-300">
                  Explore more tours
                </Link>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-full border-[1.5px] border-white/70 px-7 py-4 text-sm font-semibold hover:bg-white hover:text-ink-950"
                >
                  Print booking
                </button>
              </div>
            </div>
          )}

          {!done && (
            <div className="mt-10 hidden items-center gap-3 border-t border-white/10 pt-6 lg:flex">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/60 px-6 py-3.5 text-sm font-semibold hover:bg-white hover:text-ink-950"
                >
                  <ChevronLeft width={16} height={16} /> Back
                </button>
              ) : (
                <Link
                  href={`/tours/${tour.slug}`}
                  scroll={false}
                  className="flex items-center gap-1.5 rounded-full border-[1.5px] border-white/60 px-6 py-3.5 text-sm font-semibold hover:bg-white hover:text-ink-950"
                >
                  <ChevronLeft width={16} height={16} /> Back to tour
                </Link>
              )}
              <NextButton step={step} onClick={next} className="ml-auto" />
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="rise lg:sticky lg:top-6 lg:self-start" style={{ animationDelay: "200ms" }}>
          <div className="glass overflow-hidden rounded-3xl">
            <div className="relative h-36">
              <Image src={tour.image.replace("w=2400", "w=900")} alt="" fill sizes="380px" className="object-cover" />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,12,18,.95),rgba(0,0,0,0)_70%)]" />
              <span className="absolute bottom-3 left-5">
                <span className="text-xs text-white/80">
                  {tour.country} · {tour.place}
                </span>
                <span className="block font-display text-[38px] leading-none">{tour.title}</span>
              </span>
            </div>
            <dl className="px-5 pt-2 text-[13px]">
              {[
                ["Dates", `${formatDay(departure.start)} – ${formatDay(end)}, ${departure.start.slice(0, 4)}`],
                ["Travelers", `${adults} ${adults === 1 ? "adult" : "adults"}${children ? `, ${children} ${children === 1 ? "child" : "children"}` : ""}`],
                ["Flight from", city],
                ["Hotel", hotel.label],
                ["Room · meals", `${price.room.label} · ${price.meal.label}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-white/10 py-2.5">
                  <dt className="text-white/65">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="px-5 pb-5 pt-3 text-[13px]">
              {price.lines.map((l) => (
                <p key={l.label} className="flex justify-between gap-4 py-1">
                  <span className="text-white/70">{l.label}</span>
                  <span>
                    {l.amount < 0 ? "−" : ""}
                    {formatPrice(Math.abs(l.amount))}
                  </span>
                </p>
              ))}
              {payFull && (
                <p className="flex justify-between py-1 text-emerald-300">
                  <span>Paid in full (−3%)</span>
                  <span>−{formatPrice(price.total - total)}</span>
                </p>
              )}
              <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-4">
                <span className="text-base">Total</span>
                <b key={total} className="rise text-[32px]">
                  {formatPrice(total)}
                </b>
              </div>
              {price.savings > 0 && (
                <p className="text-right text-emerald-300">You save {formatPrice(price.savings)} with early booking</p>
              )}
              {!done && (
                <>
                  <p className="mt-4 text-center text-xs text-emerald-300" aria-live="off">
                    ● Price locked for {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")} min
                  </p>
                  <Link
                    href={`/request?tour=${tour.slug}`}
                    className="mt-3 block rounded-full border-[1.5px] border-white/50 py-3 text-center text-[13px] font-semibold uppercase tracking-[0.08em] hover:bg-white hover:text-ink-950"
                  >
                    Not ready? Just send a request
                  </Link>
                  <p className="mt-3 text-center text-xs text-white/55">Free cancellation up to 14 days before departure</p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile action bar */}
      {!done && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-white/10 bg-ink-950/95 px-5 py-3 backdrop-blur lg:hidden">
          {step > 1 && (
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep(step - 1)}
              className="grid h-12 w-12 flex-none place-items-center rounded-full border border-white/30"
            >
              <ChevronLeft />
            </button>
          )}
          <div className="min-w-0">
            <p className="text-xs text-white/60">Total</p>
            <p className="text-xl font-bold">{formatPrice(total)}</p>
          </div>
          <NextButton step={step} onClick={next} className="ml-auto" />
        </div>
      )}
    </div>
  );
}

function NextButton({ step, onClick, className = "" }: { step: number; onClick: () => void; className?: string }) {
  const label = step === 1 ? "Next: hotel" : step === 2 ? "Next: contacts" : "Confirm booking";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-center gap-2 rounded-full bg-accent-400 px-6 py-3.5 text-sm font-bold text-ink-950 transition-colors hover:bg-accent-300 sm:px-7 ${className}`}
    >
      {label}
      <ArrowRight width={17} height={17} className="transition-transform group-hover:translate-x-1" />
    </button>
  );
}

function Calendar({ tour, selected, onSelect }: { tour: Tour; selected: number; onSelect: (i: number) => void }) {
  const months = [...new Set(tour.departures.map((d) => d.start.slice(0, 7)))].sort();
  const selectedMonth = tour.departures[selected].start.slice(0, 7);
  const [shown, setShown] = useState(selectedMonth);
  const mi = months.indexOf(shown);
  const [y, m] = shown.split("-").map(Number);

  const start = tour.departures[selected].start;
  const end = addDays(start, tour.nights);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${shown}-${String(i + 1).padStart(2, "0")}`),
  ];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={mi <= 0}
          onClick={() => setShown(months[mi - 1])}
          className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-25"
        >
          <ChevronLeft width={18} height={18} />
        </button>
        <p className="font-semibold">
          {MONTHS[m - 1]} {y}
        </p>
        <button
          type="button"
          aria-label="Next month"
          disabled={mi >= months.length - 1}
          onClick={() => setShown(months[mi + 1])}
          className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-25"
        >
          <ChevronRight width={18} height={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[13px]">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-2 text-[11px] text-white/45">
            {d}
          </span>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <span key={`e${i}`} />;
          const dep = tour.departures.findIndex((d) => d.start === iso);
          const isStart = iso === start;
          const isEnd = iso === end;
          const inRange = iso > start && iso < end;
          const day = Number(iso.slice(8));
          if (dep >= 0 && !isStart)
            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelect(dep)}
                aria-label={`Depart on ${formatDay(iso)} for ${formatPrice(tour.departures[dep].price)}`}
                className="relative mx-auto flex h-11 w-full flex-col items-center justify-center rounded-lg font-semibold hover:bg-white/10"
              >
                {day}
                <span className="text-[9px] font-normal text-emerald-300">${tour.departures[dep].price}</span>
              </button>
            );
          return (
            <span
              key={iso}
              aria-current={isStart ? "date" : undefined}
              className={`flex h-11 flex-col items-center justify-center ${
                isStart
                  ? "rounded-l-lg bg-accent-400 font-bold text-ink-950"
                  : isEnd
                    ? "rounded-r-lg bg-accent-400 font-bold text-ink-950"
                    : inRange
                      ? "bg-accent-400/20"
                      : "text-white/30"
              }`}
            >
              {day}
              {isStart && <span className="text-[9px] font-semibold">${tour.departures[dep].price}</span>}
            </span>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-white/55">
        <span className="text-emerald-300">$</span> other departure dates · {tour.nights} nights selected
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {tour.departures.map((d, i) => (
          <Pill
            key={d.start}
            on={i === selected}
            onClick={() => {
              onSelect(i);
              setShown(d.start.slice(0, 7));
            }}
          >
            {formatDay(d.start)} · {formatPrice(d.price)}
          </Pill>
        ))}
      </div>
    </div>
  );
}

function Counter({
  label,
  note,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  note: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const btn =
    "grid h-9 w-9 place-items-center rounded-full border border-white/20 text-lg hover:border-accent-400 disabled:opacity-30 disabled:hover:border-white/20";
  return (
    <div className="flex items-center justify-between border-b border-white/15 py-4">
      <div>
        <p className="text-sm">{label}</p>
        <p className="text-xs text-white/55">{note}</p>
      </div>
      <div className="flex items-center gap-4">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={btn}>
          −
        </button>
        <span className="w-4 text-center font-bold" aria-live="polite">
          {value}
        </span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={btn}>
          +
        </button>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/65">{children}</h2>;
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${
        on ? "border-white bg-white font-semibold text-ink-950" : "border-white/15 text-white/85 hover:border-white/40"
      }`}
    >
      {children}
    </button>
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

export const inputCls = (error?: string) =>
  `h-12 w-full rounded-xl border bg-black/30 px-4 text-[15px] outline-none transition-colors placeholder:text-white/35 focus:border-accent-400 ${
    error ? "border-red-400" : "border-white/15"
  }`;
