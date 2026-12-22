"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { saveCustomer, type FormState } from "@/app/actions/customers";
import { COUNTRIES } from "@/lib/countries";
import { money } from "@/lib/format";

export type CustomerDefaults = Record<
  "id" | "name" | "email" | "company" | "country" | "plan" | "interval" | "seats" | "health" | "notes" | "trial", string
>;
type PlanOption = { id: string; name: string; monthly: number; yearly: number; seats: number };

const arrow = {
  backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
};
const selectCls = "field appearance-none bg-[length:14px] bg-[right_14px_center] bg-no-repeat pr-9";

export function CustomerForm({ defaults, plans, back, cancelHref, planLocked }: {
  defaults: CustomerDefaults; plans: PlanOption[]; back: string; cancelHref: string; planLocked: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCustomer, {});
  // After a failed save, show what the person typed rather than the original values
  const v = { ...defaults, ...state.fields };
  const isNew = !defaults.id;
  const [plan, setPlan] = useState(v.plan);
  const [interval, setBilling] = useState(v.interval);
  const chosen = plans.find((p) => p.id === plan);

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="id" value={defaults.id} />
      <input type="hidden" name="back" value={back} />

      <fieldset className="card space-y-3 p-4">
        <legend className="sr-only">Contact</legend>
        <Field label="Contact name"><input name="name" defaultValue={v.name} required autoComplete="off" className="field" /></Field>
        <Field label="Email"><input name="email" type="email" defaultValue={v.email} required autoComplete="off" className="field" /></Field>
        <Field label="Company"><input name="company" defaultValue={v.company} required autoComplete="off" className="field" /></Field>
        <Field label="Country">
          <select name="country" defaultValue={v.country} className={selectCls} style={arrow}>
            {COUNTRIES.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </Field>
      </fieldset>

      <fieldset className="card space-y-3 p-4" disabled={planLocked}>
        <legend className="sr-only">Subscription</legend>
        {planLocked && <p className="text-sm text-white/65">The subscription is canceled. Reactivate it to change the plan.</p>}
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Plan">
          {plans.map((p) => {
            const on = plan === p.id;
            const price = interval === "year" ? Math.round(p.yearly / 12) : p.monthly;
            return (
              <label key={p.id}
                     className={`cursor-pointer rounded-2xl border px-3 py-2.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-white/50
                       ${on ? "border-white/60 bg-white/18" : "border-white/10 bg-black/10 hover:bg-white/8"}`}>
                <input type="radio" name="plan" value={p.id} checked={on} onChange={() => setPlan(p.id)} className="sr-only" />
                <span className="block text-sm font-semibold">{p.name}</span>
                <span className="block text-xs text-white/65">{money(price)}/mo · {p.seats} seats</span>
              </label>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Billing">
            <select name="interval" value={interval} onChange={(e) => setBilling(e.target.value)} className={selectCls} style={arrow}>
              <option value="month">Monthly</option>
              <option value="year">Yearly (2 months free)</option>
            </select>
          </Field>
          <Field label="Seats">
            <input name="seats" type="number" min={1} max={1000} defaultValue={v.seats} className="field" />
          </Field>
        </div>
        {chosen && (
          <p className="text-xs text-white/60">
            {interval === "year" ? `${money(chosen.yearly)} billed yearly` : `${money(chosen.monthly)} billed monthly`}
            {!isNew && " · upgrades and downgrades are recorded in the revenue history"}
          </p>
        )}
        {isNew && (
          <Field label="Start with">
            <select name="trial" defaultValue={v.trial} className={selectCls} style={arrow}>
              <option value="yes">14-day free trial</option>
              <option value="no">Paid plan, charge the first invoice today</option>
            </select>
          </Field>
        )}
      </fieldset>

      <fieldset className="card space-y-3 p-4">
        <legend className="sr-only">Notes</legend>
        {!isNew && (
          <Field label="Health score (0–100)">
            <input name="health" type="number" min={0} max={100} defaultValue={v.health} className="field" />
          </Field>
        )}
        <Field label="Notes">
          <textarea name="notes" rows={3} defaultValue={v.notes} className="field resize-y" placeholder="Anything the team should know" />
        </Field>
      </fieldset>

      {state.error && <p role="alert" className="rounded-2xl bg-black/30 px-4 py-2.5 text-sm text-bad">{state.error}</p>}

      <div className="flex gap-2">
        <button disabled={pending}
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold hover:brightness-110 disabled:opacity-60">
          {pending ? "Saving…" : isNew ? "Add customer" : "Save changes"}
        </button>
        <Link href={cancelHref} scroll={false} className="rounded-full bg-white/12 px-5 py-2.5 text-sm font-medium hover:bg-white/20">
          Cancel
        </Link>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-xs text-white/65">{label}</span>
      {children}
    </label>
  );
}
