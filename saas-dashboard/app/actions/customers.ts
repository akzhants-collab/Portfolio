"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getUser, getUserSupabase } from "@/lib/supabase/server";
import { COUNTRIES } from "@/lib/countries";

export type FormState = { error?: string; fields?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLANS = ["starter", "growth", "scale", "enterprise"];

/** Turns database errors into sentences a person can act on */
function explain(message: string) {
  if (/customers_email_key|duplicate key/i.test(message)) return "A customer with this email already exists.";
  if (/permission denied|row-level security/i.test(message)) return "Your session has expired. Sign in again to make changes.";
  return message;
}

/** Only keep the list's own query string when going back to it */
const listSearch = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("?") ? s : "";
};

export async function saveCustomer(_: FormState, form: FormData): Promise<FormState> {
  const fields = Object.fromEntries(
    ["id", "name", "email", "company", "country", "plan", "interval", "seats", "trial", "notes", "health"].map((k) => [
      k, String(form.get(k) ?? "").trim(),
    ]),
  );
  if (!(await getUser())) return { error: "Sign in to add or change customers.", fields };

  const country = COUNTRIES.find(([, code]) => code === fields.country);
  if (!fields.name) return { error: "Enter the contact name.", fields };
  if (!EMAIL.test(fields.email)) return { error: "Enter a valid email address.", fields };
  if (!fields.company) return { error: "Enter the company name.", fields };
  if (!country) return { error: "Choose a country.", fields };
  // A canceled subscription's plan fields are disabled in the form, so they are not sent
  const keepPlan = Boolean(fields.id) && !fields.plan;
  if (!keepPlan && !PLANS.includes(fields.plan)) return { error: "Choose a plan.", fields };
  const interval = fields.interval === "year" ? "year" : "month";
  const seats = Number.parseInt(fields.seats) || 1;
  if (seats < 1 || seats > 1000) return { error: "Seats must be between 1 and 1000.", fields };
  const health = fields.health === "" ? null : Number.parseInt(fields.health);
  if (health != null && (Number.isNaN(health) || health < 0 || health > 100)) {
    return { error: "Health must be a number from 0 to 100.", fields };
  }

  const db = await getUserSupabase();
  let id = fields.id;
  if (id) {
    const upd = await db.rpc("update_customer", {
      p_id: id, p_name: fields.name, p_email: fields.email, p_company: fields.company,
      p_country: country[0], p_country_code: country[1], p_notes: fields.notes, p_health_score: health,
    });
    if (upd.error) return { error: explain(upd.error.message), fields };

    const sub = await db.from("subscriptions").select("plan_id, billing_interval, seats, status")
      .eq("customer_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    const s = sub.data;
    if (!keepPlan && s && s.status !== "canceled" && (s.plan_id !== fields.plan || s.billing_interval !== interval || s.seats !== seats)) {
      const chg = await db.rpc("change_plan", { p_customer: id, p_plan: fields.plan, p_interval: interval, p_seats: seats });
      if (chg.error) return { error: explain(chg.error.message), fields };
    }
  } else {
    const res = await db.rpc("create_customer", {
      p_name: fields.name, p_email: fields.email, p_company: fields.company,
      p_country: country[0], p_country_code: country[1], p_plan: fields.plan, p_interval: interval,
      p_seats: seats, p_start_trial: fields.trial !== "no", p_notes: fields.notes,
    });
    if (res.error) return { error: explain(res.error.message), fields };
    id = res.data as string;
  }
  redirect(`/customers/${id}${listSearch(form.get("back"))}`);
}

export type ActionState = { error?: string; done?: boolean };

/** Subscription changes and deleting, from the customer profile */
export async function customerAction(_: ActionState, form: FormData): Promise<ActionState> {
  if (!(await getUser())) return { error: "Sign in to make changes." };
  const id = String(form.get("id") ?? "");
  const action = String(form.get("action") ?? "");
  const back = listSearch(form.get("back"));
  const db = await getUserSupabase();

  if (action === "delete") {
    const { error, count } = await db.from("customers").delete({ count: "exact" }).eq("id", id);
    if (error) return { error: explain(error.message) };
    if (!count) return { error: "This customer could not be deleted." };
    redirect(`/customers${back}`);
  }

  const fn = ({ activate: "activate_subscription", cancel: "cancel_subscription", reactivate: "reactivate_subscription" } as const)[
    action as "activate" | "cancel" | "reactivate"
  ];
  if (!fn) return { error: "Unknown action." };
  const { error } = await db.rpc(fn, { p_customer: id });
  if (error) return { error: explain(error.message) };
  redirect(`/customers/${id}${back}`);
}

/** Refund a paid payment or charge a failed one again, from the Payments page */
export async function paymentAction(_: ActionState, form: FormData): Promise<ActionState> {
  if (!(await getUser())) return { error: "Sign in to make changes." };
  const id = String(form.get("id") ?? "");
  const action = String(form.get("action") ?? "");
  const fn = action === "refund" ? "refund_payment" : action === "retry" ? "retry_payment" : null;
  if (!fn) return { error: "Unknown action." };
  const db = await getUserSupabase();
  const { error } = await db.rpc(fn, { p_payment: id });
  if (error) return { error: explain(error.message) };
  revalidatePath("/", "layout");
  return { done: true };
}

/** Generate the demo data again, from Settings */
export async function resetDemo(): Promise<ActionState> {
  if (!(await getUser())) return { error: "Sign in to reset the demo data." };
  const db = await getUserSupabase();
  const { error } = await db.rpc("reset_demo_data");
  if (error) return { error: explain(error.message) };
  revalidatePath("/", "layout");
  return { done: true };
}
