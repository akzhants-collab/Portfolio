# Metrica — SaaS Revenue Dashboard

A subscription analytics dashboard in the style of Apple visionOS: frosted glass windows over a blurred room, a floating icon rail and a tab bar.
Built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS 4** and **Supabase** (Postgres).

> Work in progress. Stage 2 of 5: layout and Overview.

![Overview](docs/overview.jpg)

## Features so far

- **visionOS-style interface**: a frosted glass window over a blurred office photo, a floating icon rail, and a pill tab bar under the window. On phones the rail becomes a floating bottom bar
- **Light and dark glass**, remembered between visits and applied before the first paint
- **Overview** with live numbers from the database: MRR, paying customers, monthly churn and revenue per customer, each with a trend line and the change for the period
- **Period switch** (7D, 30D, 90D, 12M) that recalculates every number and chart; kept in the URL (`/?period=90d`)
- **Revenue chart** with a crosshair tooltip and a dashed straight-line forecast
- Plans breakdown ring, recent transactions, top countries by MRR, and when the next ARR milestone is reached at the current growth rate
- Notifications menu with failed payments from the last 7 days
- Loading skeletons while data streams in, and a friendly error screen if the database can't be reached

## Database

All data lives in Supabase Postgres. The schema is in [`supabase/migrations`](supabase/migrations):

| Table | What it stores |
| --- | --- |
| `plans` | Pricing plans: Starter, Growth, Scale, Enterprise (monthly and yearly prices) |
| `customers` | Companies that pay for the product: contact, country, health score |
| `subscriptions` | Current plan, billing interval, seats and status (trialing, active, past due, canceled) |
| `payments` | Every charge with an invoice number: paid, failed or refunded |
| `subscription_events` | Revenue movements: new, upgrade, downgrade, churn, reactivation, with the change in MRR |

`metrics_series(period)` returns MRR and customer counts at evenly spaced points for the Overview, and `payment_feed` joins payments with customers and plans.
Reporting views compute the numbers on the dashboard inside the database:
`dashboard_kpis` (MRR, paying customers, churn rate, ARPU, now and 30 days ago), `mrr_by_month` (new, expansion, contraction and churned MRR),
`cash_by_month` (collected, refunded and failed payments), `plan_breakdown`, `revenue_by_country`, `cohort_retention`, `trial_funnel` and `customer_overview`.

Row level security is on for every table: anyone can read the demo data, only signed-in users can change it.

`select public.seed_demo_data();` fills the database with about 420 customers and two years of subscriptions, payments and revenue events up to today.
Running it again starts over.

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste [`supabase/setup.sql`](supabase/setup.sql) and press **Run**. It runs every file in `supabase/migrations` in order.
3. Copy `.env.example` to `.env.local` and fill in the Project URL and publishable key from **Project Settings → API**.
4. Run the app:

```bash
npm install
npm run dev
```

Open http://localhost:3000.
