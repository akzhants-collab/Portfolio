"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { EXTRAS, LOCATIONS, type Car } from "@/data/cars";
import { saveBooking, useStoredBookings } from "@/lib/bookings";
import { diffDays, eachDay, formatDate, toKey } from "@/lib/dates";
import { useToday } from "@/lib/useToday";
import RentalCalendar, { bookedSet } from "./RentalCalendar";
import { CalendarIcon, CheckIcon } from "./Icons";

const TIMES = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);
const HOTEL_FEE = 25;
const WEEKLY_DISCOUNT = 0.1;

type Fields = "name" | "email" | "phone" | "dates" | "age" | "terms";
type Errors = Partial<Record<Fields, string>>;

interface Confirmation {
  ref: string;
  name: string;
  email: string;
  start: Date;
  end: Date;
  pickup: string;
  total: number;
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function Booking({ car }: { car: Car }) {
  const today = useToday();
  const stored = useStoredBookings(car.slug);

  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [calendarNote, setCalendarNote] = useState<string | null>(null);

  const [pickup, setPickup] = useState(LOCATIONS[0]);
  const [dropoff, setDropoff] = useState(LOCATIONS[0]);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [extras, setExtras] = useState<string[]>(["insurance"]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const booked = useMemo(
    () => (today ? bookedSet(today, car.booked, stored) : new Set<string>()),
    [today, car.booked, stored],
  );

  const minAge = car.carClass === "Business" || car.carClass === "Sports" ? 25 : 21;
  const days = start && end ? diffDays(start, end) : 0;
  const base = days * car.pricePerDay;
  const discount = days >= 7 ? Math.round(base * WEEKLY_DISCOUNT) : 0;
  const extrasTotal = EXTRAS.filter((e) => extras.includes(e.id)).reduce((s, e) => s + e.price * days, 0);
  const delivery = (pickup.startsWith("Hotel") ? HOTEL_FEE : 0) + (dropoff.startsWith("Hotel") ? HOTEL_FEE : 0);
  const total = base - discount + extrasTotal + (days ? delivery : 0);

  const selectDate = (d: Date) => {
    setCalendarNote(null);
    if (!start || end || d <= start) {
      setStart(d);
      setEnd(null);
      return;
    }
    const clash = eachDay(start, d).some((day) => booked.has(toKey(day)));
    if (clash) {
      setStart(d);
      setEnd(null);
      setCalendarNote("Those dates include days when the car is already booked. Pick-up moved to the date you clicked.");
      return;
    }
    setEnd(d);
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!start || !end) e.dates = "Choose pick-up and return dates in the calendar.";
    if (name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
    if (phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number.";
    if (!age) e.age = `You must be at least ${minAge} to rent this car.`;
    if (!terms) e.terms = "Please accept the rental terms.";
    return e;
  };

  // Errors appear after the first submit attempt and update live as fields are fixed.
  const errors: Errors = submitted ? validate() : {};

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setSubmitted(true);
    const e = validate();
    if (Object.keys(e).length || !start || !end) {
      const first = document.querySelector<HTMLElement>(`[data-field="${Object.keys(e)[0]}"]`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900)); // simulate a request
    const ref = `VL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    saveBooking({ ref, slug: car.slug, start: toKey(start), end: toKey(end) });
    setConfirmation({ ref, name: name.trim(), email, start, end, pickup, total });
    setSubmitting(false);
    setSubmitted(false);
    setStart(null);
    setEnd(null);
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  if (confirmation) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center ring-1 ring-zinc-200 sm:p-12">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckIcon width={32} height={32} />
        </span>
        <h2 className="mt-6 font-display text-3xl font-bold text-ink-950">Booking confirmed!</h2>
        <p className="mx-auto mt-3 max-w-md text-zinc-500">
          Thank you, {confirmation.name.split(" ")[0]}. We&apos;ve sent the details to{" "}
          <span className="font-medium text-ink-950">{confirmation.email}</span>.
        </p>
        <dl className="mx-auto mt-8 grid max-w-lg gap-4 rounded-2xl bg-zinc-50 p-6 text-left sm:grid-cols-2">
          <Info label="Booking reference" value={confirmation.ref} />
          <Info label="Car" value={`${car.brand} ${car.model}`} />
          <Info
            label="Dates"
            value={`${formatDate(confirmation.start)} – ${formatDate(confirmation.end, { day: "numeric", month: "short", year: "numeric" })}`}
          />
          <Info label="Pick-up" value={confirmation.pickup} />
          <Info label="Total to pay at pick-up" value={money(confirmation.total)} />
        </dl>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-ink-950 hover:bg-zinc-50"
          >
            Make another booking
          </button>
          <Link href="/cars" className="rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold text-white hover:bg-ink-800">
            Back to the fleet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {/* 1. Dates */}
      <Card step={1} title="Choose your dates" data-field="dates">
        {today ? (
          <RentalCalendar today={today} booked={booked} start={start} end={end} onSelect={selectDate} />
        ) : (
          <div className="h-80 animate-pulse rounded-2xl bg-zinc-100" />
        )}
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-zinc-50 px-4 py-3 text-sm">
          <CalendarIcon className="shrink-0 text-zinc-400" />
          {start && end ? (
            <span className="flex-1 text-ink-950">
              <b>{formatDate(start, { weekday: "short", day: "numeric", month: "short" })}</b> →{" "}
              <b>{formatDate(end, { weekday: "short", day: "numeric", month: "short" })}</b> · {days}{" "}
              {days === 1 ? "day" : "days"}
            </span>
          ) : start ? (
            <span className="flex-1 text-zinc-500">Pick-up {formatDate(start)}. Now choose a return date.</span>
          ) : (
            <span className="flex-1 text-zinc-500">Select a pick-up date, then a return date.</span>
          )}
          {start && (
            <button
              type="button"
              onClick={() => { setStart(null); setEnd(null); }}
              className="shrink-0 text-sm font-semibold text-accent-600 hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        {calendarNote && <p className="mt-3 text-sm text-amber-700">{calendarNote}</p>}
        {errors.dates && <ErrorText>{errors.dates}</ErrorText>}
      </Card>

      {/* 2. Trip details */}
      <Card step={2} title="Pick-up and return">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Pick-up location" value={pickup} onChange={setPickup} options={LOCATIONS} />
          <Select label="Pick-up time" value={pickupTime} onChange={setPickupTime} options={TIMES} />
          <Select label="Return location" value={dropoff} onChange={setDropoff} options={LOCATIONS} />
          <Select label="Return time" value={returnTime} onChange={setReturnTime} options={TIMES} />
        </div>

        <p className="mt-6 text-sm font-semibold text-ink-950">Extras</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {EXTRAS.map((x) => {
            const on = extras.includes(x.id);
            return (
              <label
                key={x.id}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 text-sm transition ${
                  on ? "border-ink-950 bg-ink-950/[0.03]" : "border-zinc-200 hover:border-zinc-400"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => setExtras((l) => (on ? l.filter((v) => v !== x.id) : [...l, x.id]))}
                    className="h-4 w-4 accent-ink-950"
                  />
                  {x.label}
                </span>
                <span className="text-zinc-500">${x.price}/day</span>
              </label>
            );
          })}
        </div>
      </Card>

      {/* 3. Driver */}
      <Card step={3} title="Driver details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" field="name" value={name} onChange={setName} error={errors.name} autoComplete="name" className="sm:col-span-2" />
          <Input label="Email" field="email" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="email" />
          <Input label="Phone" field="phone" type="tel" value={phone} onChange={setPhone} error={errors.phone} autoComplete="tel" placeholder="+1 555 000 0000" />
        </div>
        <div className="mt-5 space-y-3">
          <Check field="age" checked={age} onChange={setAge} error={errors.age}>
            I am at least {minAge} years old and have held a driving licence for 2+ years.
          </Check>
          <Check field="terms" checked={terms} onChange={setTerms} error={errors.terms}>
            I accept the rental terms. No payment is taken now.
          </Check>
        </div>
      </Card>

      {/* Summary */}
      <div className="rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
        <h3 className="font-display text-xl font-semibold">Price summary</h3>
        {days ? (
          <dl className="mt-5 space-y-3 text-sm">
            <Row label={`${money(car.pricePerDay)} × ${days} ${days === 1 ? "day" : "days"}`} value={money(base)} />
            {discount > 0 && <Row label="Weekly discount (−10%)" value={`−${money(discount)}`} accent />}
            {EXTRAS.filter((e) => extras.includes(e.id)).map((e) => (
              <Row key={e.id} label={`${e.label} × ${days}`} value={money(e.price * days)} />
            ))}
            {delivery > 0 && <Row label="Hotel delivery" value={money(delivery)} />}
            <div className="flex items-end justify-between border-t border-white/10 pt-4">
              <dt className="text-zinc-400">Total</dt>
              <dd className="font-display text-3xl font-bold">{money(total)}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-zinc-400">Select your dates to see the total price.</p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-accent-400 py-4 font-semibold text-ink-950 transition hover:bg-accent-300 disabled:opacity-60"
        >
          {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950 border-t-transparent" />}
          {submitting ? "Confirming…" : "Confirm booking"}
        </button>
        <p className="mt-3 text-center text-xs text-zinc-400">Pay at pick-up · Free cancellation up to 48 hours before</p>
      </div>
    </form>
  );
}

function Card({ step, title, children, ...rest }: { step: number; title: string; children: ReactNode; "data-field"?: string }) {
  return (
    <section className="rounded-3xl bg-white p-6 ring-1 ring-zinc-200 sm:p-8" {...rest}>
      <h3 className="flex items-center gap-3 font-display text-xl font-semibold text-ink-950">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-400 text-sm font-bold">{step}</span>
        {title}
      </h3>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-zinc-700">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-3 outline-none transition focus:border-ink-950"
      >
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

function Input({
  label, field, value, onChange, error, className = "", ...props
}: {
  label: string; field: Fields; value: string; onChange: (v: string) => void; error?: string; className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label className={`block text-sm ${className}`} data-field={field}>
      <span className="font-medium text-zinc-700">{label}</span>
      <input
        {...props}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-3 outline-none transition focus:border-ink-950 ${
          error ? "border-red-400" : "border-zinc-200"
        }`}
      />
      {error && <ErrorText>{error}</ErrorText>}
    </label>
  );
}

function Check({ field, checked, onChange, error, children }: { field: Fields; checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div data-field={field}>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-zinc-700">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-ink-950" />
        {children}
      </label>
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  );
}

function ErrorText({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-sm text-red-600">{children}</p>;
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-zinc-400">{label}</dt>
      <dd className={accent ? "text-accent-400" : ""}>{value}</dd>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="font-semibold text-ink-950">{value}</dd>
    </div>
  );
}
