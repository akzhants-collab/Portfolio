import Link from "next/link";
import { notFound } from "next/navigation";
import { DataError } from "../DataError";
import { CustomerForm, type CustomerDefaults } from "./CustomerForm";
import { customerSearch, getCustomer, getCustomerNotes, getPlans, parseCustomerQuery } from "@/lib/customers";
import { getUser } from "@/lib/supabase/server";

type Search = Promise<Record<string, string | string[] | undefined>>;

/** The add form (no id) or the edit form for one customer */
export async function CustomerEditor({ id: idPromise, searchParams }: { id?: Promise<string>; searchParams: Search }) {
  const id = idPromise ? await idPromise : undefined;
  const back = customerSearch(parseCustomerQuery(await searchParams));
  const here = id ? `/customers/${id}/edit${back}` : `/customers/new${back}`;

  let data;
  try {
    data = await Promise.all([getUser().catch(() => null), getPlans(), id ? getCustomer(id) : null, id ? getCustomerNotes(id) : null]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [user, plans, customer, notes] = data;
  if (id && !customer) notFound();

  const title = customer ? "Edit customer" : "Add customer";
  if (!user) {
    return (
      <div className="space-y-4 pr-12">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="text-sm text-white/70">Sign in with the demo account to add and change customers. Everyone can look around without signing in.</p>
        <Link href={`/login?next=${encodeURIComponent(here)}`}
              className="inline-block rounded-full bg-white/90 px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-white">
          Sign in
        </Link>
      </div>
    );
  }

  const defaults: CustomerDefaults = customer
    ? {
        id: customer.id, name: customer.name, email: customer.email, company: customer.company, country: customer.country_code,
        plan: customer.plan_id ?? "growth", interval: customer.billing_interval ?? "month", seats: String(customer.seats ?? 1),
        health: String(customer.health_score), notes: notes ?? "", trial: "yes",
      }
    : { id: "", name: "", email: "", company: "", country: "US", plan: "growth", interval: "month", seats: "1", health: "", notes: "", trial: "yes" };

  return (
    <div className="space-y-4">
      <div className="pr-12">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {customer && <p className="text-sm text-white/60">{customer.company}</p>}
      </div>
      <CustomerForm defaults={defaults} back={back} planLocked={customer?.status === "canceled"}
                    cancelHref={customer ? `/customers/${customer.id}${back}` : `/customers${back}`}
                    plans={plans.map((p) => ({ id: p.id, name: p.name, monthly: p.price_monthly_cents, yearly: p.price_yearly_cents, seats: p.included_seats }))} />
    </div>
  );
}
