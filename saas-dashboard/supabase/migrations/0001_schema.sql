-- Metrica: tables, types, row level security
-- Safe to run on a fresh Supabase project (SQL Editor -> New query -> Run).

create extension if not exists pgcrypto;

create type public.billing_interval as enum ('month', 'year');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'canceled');
create type public.payment_status as enum ('paid', 'failed', 'refunded');
create type public.subscription_event_type as enum
  ('trial_started', 'new', 'upgrade', 'downgrade', 'churn', 'reactivation');

-- Pricing plans
create table public.plans (
  id                  text primary key,              -- 'starter', 'growth', ...
  name                text not null,
  price_monthly_cents integer not null check (price_monthly_cents >= 0),
  price_yearly_cents  integer not null check (price_yearly_cents >= 0),
  included_seats      integer not null default 1,
  sort_order          integer not null default 0
);

-- Customers (companies that pay for the product)
create table public.customers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,                       -- contact person
  email         text not null unique,
  company       text not null,
  country       text not null,
  country_code  char(2) not null,
  avatar_url    text,
  health_score  smallint not null default 70 check (health_score between 0 and 100),
  notes         text,
  created_at    timestamptz not null default now()
);
create index customers_created_at_idx on public.customers (created_at);
create index customers_country_idx on public.customers (country_code);

-- One subscription per customer at a time (history is kept in subscription_events)
create table public.subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  customer_id        uuid not null references public.customers (id) on delete cascade,
  plan_id            text not null references public.plans (id),
  billing_interval   public.billing_interval not null default 'month',
  seats              integer not null default 1 check (seats > 0),
  status             public.subscription_status not null default 'trialing',
  started_at         timestamptz not null default now(),
  trial_ends_at      timestamptz,
  current_period_end timestamptz,
  canceled_at        timestamptz,
  created_at         timestamptz not null default now()
);
create index subscriptions_customer_idx on public.subscriptions (customer_id);
create index subscriptions_status_idx on public.subscriptions (status);

-- Monthly value of a subscription in cents (yearly plans are spread over 12 months)
create function public.subscription_mrr_cents(s public.subscriptions)
returns integer language sql stable as $$
  select case
    when s.status not in ('active', 'past_due') then 0
    when s.billing_interval = 'year' then round(p.price_yearly_cents / 12.0)::int
    else p.price_monthly_cents
  end
  from public.plans p where p.id = s.plan_id
$$;

-- Every charge: paid, failed or refunded
create table public.payments (
  id              uuid primary key default gen_random_uuid(),
  customer_id     uuid not null references public.customers (id) on delete cascade,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  invoice_number  text not null unique,
  amount_cents    integer not null check (amount_cents >= 0),
  currency        char(3) not null default 'usd',
  status          public.payment_status not null,
  method          text not null default 'card',      -- 'card', 'paypal', 'bank_transfer'
  description     text,
  created_at      timestamptz not null default now()
);
create index payments_customer_idx on public.payments (customer_id);
create index payments_created_at_idx on public.payments (created_at);

-- Revenue movements: new, upgrade, downgrade, churn, reactivation.
-- mrr_delta_cents is the change in monthly recurring revenue.
create table public.subscription_events (
  id              uuid primary key default gen_random_uuid(),
  customer_id     uuid not null references public.customers (id) on delete cascade,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  type            public.subscription_event_type not null,
  from_plan_id    text references public.plans (id),
  to_plan_id      text references public.plans (id),
  mrr_delta_cents integer not null default 0,
  occurred_at     timestamptz not null default now()
);
create index subscription_events_occurred_idx on public.subscription_events (occurred_at);
create index subscription_events_customer_idx on public.subscription_events (customer_id);

-- Row level security.
-- Demo data is public to read (so the portfolio demo works without signing in);
-- only signed-in users can add, change or delete records.
alter table public.plans enable row level security;
alter table public.customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.subscription_events enable row level security;

do $$
declare t text;
begin
  foreach t in array array['plans','customers','subscriptions','payments','subscription_events'] loop
    execute format('create policy "Anyone can read %1$s" on public.%1$I for select to anon, authenticated using (true)', t);
    execute format('create policy "Signed-in users can add %1$s" on public.%1$I for insert to authenticated with check (true)', t);
    execute format('create policy "Signed-in users can change %1$s" on public.%1$I for update to authenticated using (true) with check (true)', t);
    execute format('create policy "Signed-in users can delete %1$s" on public.%1$I for delete to authenticated using (true)', t);
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
