import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/PageHeader";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DataError } from "@/components/DataError";
import { PLAN_COLORS } from "@/components/overview/PlansRing";
import { ResetDemo } from "@/components/settings/ResetDemo";
import { signOut } from "@/app/actions/auth";
import { getPlans } from "@/lib/customers";
import { getSupabase } from "@/lib/supabase/public";
import { getUser } from "@/lib/supabase/server";
import { DEMO_EMAIL } from "@/lib/demo";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <Card title="Account" text="Visitors can look around. Signed-in users can add, edit and delete data.">
            <Suspense fallback={<div className="skeleton h-12" />}>
              <AccountInfo />
            </Suspense>
          </Card>
          <Card title="Appearance" text="Light or dark glass. The choice is remembered on this device.">
            <div className="w-fit"><ThemeToggle /></div>
          </Card>
          <Card title="Demo data" text="About 420 customers with two years of subscriptions, payments and revenue movements. It is generated again every night, so the numbers always run up to today.">
            <Suspense fallback={<div className="skeleton h-10" />}>
              <DemoData />
            </Suspense>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Plans and pricing" text="Prices used for MRR, invoices and the customer form.">
            <Suspense fallback={<div className="skeleton h-48" />}>
              <Plans />
            </Suspense>
          </Card>
          <Card title="About Metrica" text="A portfolio project: a subscription analytics dashboard built on a real database.">
            <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
              {["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Supabase Postgres", "Supabase Auth"].map((t) => (
                <li key={t} className="rounded-2xl bg-black/15 px-3 py-2 text-white/85">{t}</li>
              ))}
            </ul>
            <a href="https://github.com/akzhants-collab/Portfolio/tree/main/saas-dashboard" target="_blank" rel="noreferrer"
               className="mt-4 inline-block text-sm text-white/80 underline underline-offset-4 hover:text-white">
              Source code on GitHub
            </a>
          </Card>
        </div>
      </div>
    </>
  );
}

function Card({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="card p-4 sm:p-5" aria-label={title}>
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <p className="mt-0.5 mb-4 text-sm text-white/65">{text}</p>
      {children}
    </section>
  );
}

async function AccountInfo() {
  await connection();
  const user = await getUser().catch(() => null);
  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/login?next=/settings" className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-white">Sign in</Link>
        <span className="text-sm text-white/65">Demo account: {DEMO_EMAIL}</span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-accent font-semibold">{user.email?.[0]?.toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{user.email}</div>
        <div className="text-xs text-white/60">Signed in · can make changes</div>
      </div>
      <form action={signOut}>
        <button className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium hover:bg-white/20">Sign out</button>
      </form>
    </div>
  );
}

async function DemoData() {
  await connection();
  const db = getSupabase();
  const [user, last] = await Promise.all([getUser().catch(() => null), db.rpc("last_demo_reset")]);
  const when = last.data
    ? new Date(last.data).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC"
    : null;
  return (
    <div className="space-y-3">
      {when && <p className="text-xs text-white/60">Last reset: {when}</p>}
      {user ? <ResetDemo /> : <p className="text-sm text-white/65"><Link href="/login?next=/settings" className="underline underline-offset-4">Sign in</Link> to reset it now.</p>}
    </div>
  );
}

async function Plans() {
  await connection();
  let plans;
  try {
    plans = await getPlans();
  } catch (e) {
    return <DataError error={e} />;
  }
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-right text-xs text-white/60">
          <th className="py-2 text-left font-medium">Plan</th>
          <th className="py-2 font-medium">Monthly</th>
          <th className="py-2 font-medium">Yearly</th>
          <th className="py-2 pl-3 font-medium">Seats</th>
        </tr>
      </thead>
      <tbody>
        {plans.map((p) => (
          <tr key={p.id} className="border-t border-white/10 text-right">
            <th className="py-2.5 text-left font-medium whitespace-nowrap">
              <span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: PLAN_COLORS[p.id] }} />{p.name}
            </th>
            <td className="py-2.5">{money(p.price_monthly_cents)}</td>
            <td className="py-2.5 pl-3 whitespace-nowrap">{money(p.price_yearly_cents)} <span className="text-xs text-white/55 max-sm:hidden">({money(p.price_yearly_cents / 12)}/mo)</span></td>
            <td className="py-2.5 pl-3 text-white/75">{p.included_seats}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
