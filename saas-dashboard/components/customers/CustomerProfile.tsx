import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "../Avatar";
import { StatusBadge } from "../StatusBadge";
import { Icon } from "../icons";
import { DataError } from "../DataError";
import { HealthBar } from "./HealthBar";
import { CustomerActions } from "./CustomerActions";
import { customerSearch, getCustomer, getCustomerHistory, getCustomerNotes, getPlans, parseCustomerQuery } from "@/lib/customers";
import { getUser } from "@/lib/supabase/server";
import { money, money2 } from "@/lib/format";
import type { Plan, SubscriptionEvent } from "@/lib/database.types";

type Search = Promise<Record<string, string | string[] | undefined>>;

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export async function CustomerProfile({ id: idPromise, searchParams }: { id: Promise<string>; searchParams: Search }) {
  const id = await idPromise;
  const back = customerSearch(parseCustomerQuery(await searchParams));

  let data;
  try {
    data = await Promise.all([getCustomer(id), getCustomerNotes(id), getCustomerHistory(id), getPlans(), getUser().catch(() => null)]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [c, notes, { payments, events }, plans, user] = data;
  if (!c) notFound();

  const plan = plans.find((p) => p.id === c.plan_id);
  const included = plan?.included_seats ?? 1;
  const renews = c.status === "trialing" ? c.trial_ends_at : c.status === "canceled" ? c.canceled_at : c.current_period_end;
  const renewLabel = c.status === "trialing" ? "Trial ends" : c.status === "canceled" ? "Canceled on" : "Renews";
  const editHref = `/customers/${c.id}/edit${back}`;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3.5 pr-12">
        <Avatar name={c.name} src={c.avatar_url} size={56} />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold tracking-tight">{c.name}</h2>
          <a href={`mailto:${c.email}`} className="block truncate text-sm text-white/70 hover:text-white">{c.email}</a>
          <div className="truncate text-sm text-white/60">{c.company} · {c.country}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {user ? (
          <Link href={editHref} scroll={false}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-white">
            <Icon name="pencil" width={15} height={15} strokeWidth={2} /> Edit
          </Link>
        ) : (
          <Link href={`/login?next=${encodeURIComponent(`/customers/${c.id}${back}`)}`}
                className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium hover:bg-white/20">
            Sign in to edit
          </Link>
        )}
        <a href={`mailto:${c.email}`} className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium hover:bg-white/20">Email</a>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        <Tile label="MRR" value={c.mrr_cents ? money(c.mrr_cents) : "—"} />
        <Tile label="Lifetime value" value={money(c.ltv_cents)} />
        <div className="card rounded-2xl px-3 py-2.5">
          <dt className="text-xs text-white/60">Health</dt>
          <dd className="mt-1"><HealthBar value={c.health_score} /></dd>
        </div>
      </dl>

      <section className="card space-y-3 p-4" aria-labelledby="sub-title">
        <div className="flex items-center justify-between gap-2">
          <h3 id="sub-title" className="font-semibold">Subscription</h3>
          {c.status && <StatusBadge status={c.status} />}
        </div>
        {c.subscription_id ? (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            <Row label="Plan" value={`${c.plan_name} · ${c.billing_interval === "year" ? "yearly" : "monthly"}`} />
            <Row label="Seats" value={`${c.seats} of ${included} included`} warn={(c.seats ?? 0) > included} />
            <Row label="Customer since" value={longDate(c.created_at)} />
            {renews && <Row label={renewLabel} value={longDate(renews)} />}
          </dl>
        ) : (
          <p className="text-sm text-white/65">No subscription yet.</p>
        )}
        {user && c.status && <CustomerActions id={c.id} status={c.status} back={back} name={c.name} />}
      </section>

      <section aria-labelledby="pay-title">
        <h3 id="pay-title" className="mb-2 font-semibold">Payments</h3>
        {payments.length === 0 ? (
          <p className="card p-4 text-sm text-white/65">No payments yet{c.status === "trialing" ? ": the customer is on a free trial." : "."}</p>
        ) : (
          <ul className="card divide-y divide-white/10 px-4">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5 text-sm">
                <div className="min-w-0 flex-1">
                  <div className="truncate">{p.invoice_number}</div>
                  <div className="truncate text-xs text-white/55">{longDate(p.created_at)} · {p.method.replace("_", " ")}</div>
                </div>
                <StatusBadge status={p.status} />
                <span className={`w-20 text-right font-semibold ${p.status !== "paid" ? "text-white/55 line-through decoration-white/40" : ""}`}>
                  {money2(p.amount_cents)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {events.length > 0 && (
        <section aria-labelledby="act-title">
          <h3 id="act-title" className="mb-2 font-semibold">Activity</h3>
          <ol className="card space-y-3 p-4">
            {events.map((e) => {
              const delta = e.mrr_delta_cents;
              return (
                <li key={e.id} className="flex gap-3 text-sm">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${delta > 0 ? "bg-good" : delta < 0 ? "bg-bad" : "bg-white/50"}`} />
                  <div className="min-w-0 flex-1">
                    <div>{describe(e, plans)}</div>
                    <div className="text-xs text-white/55">{longDate(e.occurred_at)}</div>
                  </div>
                  {delta !== 0 && (
                    <span className={`shrink-0 font-semibold ${delta > 0 ? "text-good" : "text-bad"}`}>
                      {delta > 0 ? "+" : "−"}{money(Math.abs(delta))}/mo
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section aria-labelledby="notes-title">
        <h3 id="notes-title" className="mb-2 font-semibold">Notes</h3>
        <p className="card p-4 text-sm whitespace-pre-line text-white/80">
          {notes || <span className="text-white/55">No notes yet.{user ? " Add one with Edit." : ""}</span>}
        </p>
      </section>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="card rounded-2xl px-3 py-2.5">
      <dt className="text-xs text-white/60">{label}</dt>
      <dd className="mt-0.5 truncate text-lg font-semibold">{value}</dd>
    </div>
  );
}

function Row({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-white/55">{label}</dt>
      <dd className={`truncate ${warn ? "text-warn" : ""}`}>{value}</dd>
    </div>
  );
}

function describe(e: SubscriptionEvent, plans: Plan[]) {
  const name = (id: string | null) => plans.find((p) => p.id === id)?.name ?? "a plan";
  switch (e.type) {
    case "trial_started": return `Started a trial of ${name(e.to_plan_id)}`;
    case "new": return `Started paying for ${name(e.to_plan_id)}`;
    case "upgrade": return e.from_plan_id === e.to_plan_id ? `Changed billing on ${name(e.to_plan_id)}` : `Upgraded from ${name(e.from_plan_id)} to ${name(e.to_plan_id)}`;
    case "downgrade": return e.from_plan_id === e.to_plan_id ? `Changed billing on ${name(e.to_plan_id)}` : `Downgraded from ${name(e.from_plan_id)} to ${name(e.to_plan_id)}`;
    case "churn": return `Canceled ${name(e.from_plan_id)}`;
    case "reactivation": return `Came back to ${name(e.to_plan_id)}`;
  }
}

