-- Metrica: full database setup for a new Supabase project.
-- Paste this whole file into Supabase -> SQL Editor -> New query, then press Run.
-- Generated from the files in supabase/migrations.

-- ===================== migrations/0001_schema.sql =====================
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

-- ===================== migrations/0002_views.sql =====================
-- Metrica: reporting views. All numbers on the dashboard come from these.
-- security_invoker = true makes every view respect the row level security of its tables.

-- One row per customer with the current plan, MRR and lifetime value
create view public.customer_overview with (security_invoker = true) as
select
  c.id, c.name, c.email, c.company, c.country, c.country_code, c.avatar_url,
  c.health_score, c.created_at,
  s.id as subscription_id, s.plan_id, p.name as plan_name, s.billing_interval, s.seats,
  s.status, s.trial_ends_at, s.current_period_end, s.canceled_at,
  coalesce(public.subscription_mrr_cents(s), 0) as mrr_cents,
  coalesce(pay.ltv_cents, 0) as ltv_cents,
  pay.last_payment_at
from public.customers c
left join lateral (
  select * from public.subscriptions s where s.customer_id = c.id order by s.created_at desc limit 1
) s on true
left join public.plans p on p.id = s.plan_id
left join lateral (
  select sum(amount_cents) filter (where status = 'paid')::bigint as ltv_cents,
         max(created_at) as last_payment_at
  from public.payments where customer_id = c.id
) pay on true;

-- MRR movements by month: new, expansion, contraction, churn and the MRR at month end
create view public.mrr_by_month with (security_invoker = true) as
with months as (
  select generate_series(
    date_trunc('month', (select min(occurred_at) from public.subscription_events)),
    date_trunc('month', now()), interval '1 month') as month
),
moves as (
  select date_trunc('month', occurred_at) as month,
    sum(mrr_delta_cents) filter (where type in ('new', 'reactivation')) as new_cents,
    sum(mrr_delta_cents) filter (where type = 'upgrade') as expansion_cents,
    sum(mrr_delta_cents) filter (where type = 'downgrade') as contraction_cents,
    sum(mrr_delta_cents) filter (where type = 'churn') as churned_cents,
    count(*) filter (where type = 'new') as new_customers,
    count(*) filter (where type = 'churn') as churned_customers
  from public.subscription_events group by 1
)
select m.month::date as month,
  coalesce(new_cents, 0) as new_cents,
  coalesce(expansion_cents, 0) as expansion_cents,
  coalesce(contraction_cents, 0) as contraction_cents,
  coalesce(churned_cents, 0) as churned_cents,
  coalesce(new_cents, 0) + coalesce(expansion_cents, 0) + coalesce(contraction_cents, 0) + coalesce(churned_cents, 0) as net_new_cents,
  sum(coalesce(new_cents, 0) + coalesce(expansion_cents, 0) + coalesce(contraction_cents, 0) + coalesce(churned_cents, 0))
    over (order by m.month) as mrr_cents,
  coalesce(new_customers, 0) as new_customers,
  coalesce(churned_customers, 0) as churned_customers,
  sum(coalesce(new_customers, 0) - coalesce(churned_customers, 0)) over (order by m.month) as paying_customers
from months m left join moves using (month)
order by m.month;

-- Money actually received, refunded and failed, by month
create view public.cash_by_month with (security_invoker = true) as
select date_trunc('month', created_at)::date as month,
  coalesce(sum(amount_cents) filter (where status = 'paid'), 0) as collected_cents,
  coalesce(sum(amount_cents) filter (where status = 'refunded'), 0) as refunded_cents,
  coalesce(sum(amount_cents) filter (where status = 'failed'), 0) as failed_cents,
  count(*) filter (where status = 'paid') as paid_count,
  count(*) filter (where status = 'failed') as failed_count
from public.payments group by 1 order by 1;

-- Headline numbers for the Overview cards, now and 30 days ago
create view public.dashboard_kpis with (security_invoker = true) as
with ev as (select * from public.subscription_events),
now_vals as (
  select
    coalesce(sum(mrr_delta_cents), 0) as mrr_cents,
    count(*) filter (where type = 'new') - count(*) filter (where type = 'churn') as paying
  from ev
),
ago_vals as (
  select
    coalesce(sum(mrr_delta_cents), 0) as mrr_cents,
    count(*) filter (where type = 'new') - count(*) filter (where type = 'churn') as paying
  from ev where occurred_at <= now() - interval '30 days'
),
ago60 as (
  select count(*) filter (where type = 'new') - count(*) filter (where type = 'churn') as paying
  from ev where occurred_at <= now() - interval '60 days'
),
churn30 as (
  select count(*) filter (where occurred_at > now() - interval '30 days') as last30,
         count(*) filter (where occurred_at > now() - interval '60 days' and occurred_at <= now() - interval '30 days') as prev30
  from ev where type = 'churn'
)
select
  n.mrr_cents, a.mrr_cents as mrr_cents_30d_ago,
  n.paying as paying_customers, a.paying as paying_customers_30d_ago,
  round(100.0 * c.last30 / nullif(a.paying, 0), 2) as churn_rate_pct,
  round(100.0 * c.prev30 / nullif(a60.paying, 0), 2) as churn_rate_pct_prev,
  round(n.mrr_cents::numeric / nullif(n.paying, 0)) as arpu_cents,
  round(a.mrr_cents::numeric / nullif(a.paying, 0)) as arpu_cents_30d_ago,
  (select count(*) from public.subscriptions where status = 'trialing') as trialing,
  (select count(*) from public.subscriptions where status = 'past_due') as past_due
from now_vals n, ago_vals a, ago60 a60, churn30 c;

-- Current MRR and customers per plan
create view public.plan_breakdown with (security_invoker = true) as
select p.id as plan_id, p.name, p.sort_order,
  count(s.id) filter (where s.status in ('active', 'past_due')) as customers,
  coalesce(sum(public.subscription_mrr_cents(s)), 0) as mrr_cents
from public.plans p left join public.subscriptions s on s.plan_id = p.id
group by p.id order by p.sort_order;

-- Current MRR and customers per country
create view public.revenue_by_country with (security_invoker = true) as
select c.country, c.country_code,
  count(*) filter (where s.status in ('active', 'past_due')) as customers,
  coalesce(sum(public.subscription_mrr_cents(s)), 0) as mrr_cents
from public.customers c join public.subscriptions s on s.customer_id = c.id
group by 1, 2 order by mrr_cents desc;

-- Cohort retention: of the customers who started paying in a month,
-- how many were still paying N months later
create view public.cohort_retention with (security_invoker = true) as
with starts as (
  select customer_id, date_trunc('month', min(occurred_at)) as cohort
  from public.subscription_events where type = 'new' group by 1
),
ends as (
  select customer_id, date_trunc('month', max(occurred_at)) as churned
  from public.subscription_events where type = 'churn' group by 1
),
grid as (
  select s.cohort, gs.m as month_number, s.customer_id, e.churned
  from starts s left join ends e using (customer_id)
  cross join lateral generate_series(0, (extract(year from age(date_trunc('month', now()), s.cohort)) * 12
                                         + extract(month from age(date_trunc('month', now()), s.cohort)))::int) gs(m)
)
select cohort::date as cohort, month_number,
  count(*) as cohort_size,
  count(*) filter (where churned is null or churned > cohort + make_interval(months => month_number)) as retained,
  round(100.0 * count(*) filter (where churned is null or churned > cohort + make_interval(months => month_number)) / count(*), 1) as retained_pct
from grid group by 1, 2 order by 1, 2;

-- Sign-up funnel for the last 12 months
create view public.trial_funnel with (security_invoker = true) as
select date_trunc('month', c.created_at)::date as month,
  count(*) as trials,
  count(*) filter (where exists (select 1 from public.subscription_events e where e.customer_id = c.id and e.type = 'new')) as converted
from public.customers c group by 1 order by 1;

do $$
declare v text;
begin
  foreach v in array array['customer_overview','mrr_by_month','cash_by_month','dashboard_kpis','plan_breakdown',
                           'revenue_by_country','cohort_retention','trial_funnel'] loop
    execute format('grant select on public.%I to anon, authenticated', v);
  end loop;
end $$;

-- ===================== migrations/0003_seed.sql =====================
-- Metrica: demo data generator.
-- Creates ~420 customers with 2 years of subscriptions, payments and revenue
-- events up to the given date. Running it again wipes the tables and starts over.
--   select public.seed_demo_data();              -- up to today
--   select public.seed_demo_data('2026-12-20');  -- up to a fixed date

insert into public.plans (id, name, price_monthly_cents, price_yearly_cents, included_seats, sort_order) values
  ('starter',    'Starter',     2900,   29000,  3, 1),
  ('growth',     'Growth',      9900,   99000, 10, 2),
  ('scale',      'Scale',      24900,  249000, 30, 3),
  ('enterprise', 'Enterprise', 79900,  799000, 100, 4)
on conflict (id) do update set
  name = excluded.name, price_monthly_cents = excluded.price_monthly_cents,
  price_yearly_cents = excluded.price_yearly_cents, included_seats = excluded.included_seats,
  sort_order = excluded.sort_order;

create or replace function public.seed_demo_data(as_of date default current_date, customer_count int default 420)
returns text language plpgsql security definer set search_path = public as $$
declare
  firsts text[] := array['Sofia','Daniel','Emma','Kenji','Olivia','Marco','Aisha','Lucas','Hannah','Mateo',
    'Chloe','Noah','Yuki','Amara','Liam','Freya','Omar','Isabella','Ethan','Priya','Felix','Zara','Leo','Mia',
    'Arjun','Nora','Hugo','Lena','Diego','Elif','Jonas','Sara','Ravi','Clara','Tomas','Ines','Kai','Maya','Elias','Anya'];
  lasts text[] := array['Martins','Okafor','Lindqvist','Watanabe','Brooks','Rossi','Rahman','Moreau','Schmidt','Garcia',
    'Dubois','Kim','Novak','Silva','Jensen','Costa','Nakamura','Fischer','Patel','Haddad','Kowalski','Andersen','Bauer',
    'Laurent','Mendes','Yilmaz','Walsh','Nguyen','Ivanova','Larsen','Romero','Weber','Sato','Hughes','Ferrari',
    'Ahmed','Berg','Murphy','Kovacs','Reyes'];
  pre text[] := array['North','Bright','Fjord','Kumo','Lumen','Vela','Cobalt','Atelier','Silver','Blue','Nova','Quantum',
    'Pixel','Harbor','Summit','Cedar','Orbit','Echo','Prism','Aurora','Copper','Granite','Willow','Zen'];
  suf text[] := array['Labs','Analytics','Systems','Health','Studio','Pay','HQ','Cloud','Logic','Works',
    'Data','Commerce','Digital','Ventures','Software','AI','Media','Finance'];
  countries text[][] := array[
    ['United States','US'],['United States','US'],['United States','US'],['United States','US'],['United States','US'],
    ['United States','US'],['United States','US'],['United States','US'],['Germany','DE'],['Germany','DE'],['Germany','DE'],
    ['United Kingdom','GB'],['United Kingdom','GB'],['United Kingdom','GB'],['France','FR'],['France','FR'],
    ['Canada','CA'],['Canada','CA'],['Netherlands','NL'],['Spain','ES'],['Sweden','SE'],['Japan','JP'],['Australia','AU'],
    ['Italy','IT'],['United Arab Emirates','AE'],['Kazakhstan','KZ'],['Brazil','BR'],['India','IN'],['Singapore','SG'],['Poland','PL']];
  plan_ids text[] := array['starter','growth','scale','enterprise'];
  methods text[] := array['card','card','card','card','card','paypal','bank_transfer'];
  range_start timestamptz := date_trunc('month', as_of::timestamptz) - interval '23 months';
  range_end   timestamptz := as_of::timestamptz + interval '18 hours';
  span_secs   double precision := extract(epoch from range_end - range_start);
  i int; r double precision; t0 timestamptz; t timestamptz; trial_end timestamptz;
  cid uuid; sid uuid; first text; last text; company text; domain text; ctry int;
  plan_idx int; yearly boolean; mrr int; price int; new_status subscription_status;
  churn_p double precision; inv int := 1000; canceled timestamptz; last_failed boolean;
  months_since int;
begin
  perform setseed(0.42);
  truncate public.subscription_events, public.payments, public.subscriptions, public.customers;

  for i in 0 .. customer_count - 1 loop
    first   := firsts[1 + i % 40];
    last    := lasts[1 + (7 * (i / 40) + i) % 40];
    company := pre[1 + i % 24] || ' ' || suf[1 + (i / 24) % 18];  -- unique for up to 432 customers
    domain  := lower(regexp_replace(company, '[^A-Za-z]', '', 'g')) || (array['.io','.com','.co','.ai'])[1 + i % 4];
    ctry    := 1 + floor(random() * array_length(countries, 1))::int;
    -- more sign-ups in recent months: power < 1 skews towards the end of the range
    t0 := range_start + make_interval(secs => span_secs * power(random(), 0.75));

    insert into customers (name, email, company, country, country_code, health_score, created_at)
    values (first || ' ' || last,
            lower(first || '.' || last) || '@' || domain,
            company, countries[ctry][1], countries[ctry][2],
            40 + floor(random() * 61)::int, t0)
    returning id into cid;

    -- plan choice: 35% starter, 33% growth, 22% scale, 10% enterprise
    r := random();
    plan_idx := case when r < .35 then 1 when r < .68 then 2 when r < .90 then 3 else 4 end;
    yearly := random() < .25;
    trial_end := t0 + interval '14 days';

    insert into subscriptions (customer_id, plan_id, billing_interval, seats, status, started_at, trial_ends_at, created_at)
    values (cid, plan_ids[plan_idx], case when yearly then 'year' else 'month' end::billing_interval,
            1 + floor(random() * (array[3,10,30,100])[plan_idx])::int, 'trialing', t0, trial_end, t0)
    returning id into sid;
    insert into subscription_events (customer_id, subscription_id, type, to_plan_id, occurred_at)
    values (cid, sid, 'trial_started', plan_ids[plan_idx], t0);

    if trial_end > range_end then
      update subscriptions set current_period_end = trial_end where id = sid;
      continue;                                     -- still on trial today
    end if;

    if random() > .72 then                          -- trial ended without paying
      update subscriptions set status = 'canceled', canceled_at = trial_end where id = sid;
      update customers set health_score = 10 + floor(random() * 30)::int where id = cid;
      continue;
    end if;

    -- converted: bill every month (or year) until churn or today
    t := trial_end; canceled := null; last_failed := false; months_since := 0;
    mrr := case when yearly then round((select price_yearly_cents from plans where id = plan_ids[plan_idx]) / 12.0)::int
                else (select price_monthly_cents from plans where id = plan_ids[plan_idx]) end;
    insert into subscription_events (customer_id, subscription_id, type, to_plan_id, mrr_delta_cents, occurred_at)
    values (cid, sid, 'new', plan_ids[plan_idx], mrr, t);

    while t <= range_end loop
      -- charge at the start of each billing period
      if not yearly or months_since % 12 = 0 then
        price := case when yearly then (select price_yearly_cents from plans where id = plan_ids[plan_idx])
                      else (select price_monthly_cents from plans where id = plan_ids[plan_idx]) end;
        inv := inv + 1;
        if random() < .05 then                      -- card declined, retried 3 days later
          insert into payments (customer_id, subscription_id, invoice_number, amount_cents, status, method, description, created_at)
          values (cid, sid, 'INV-' || inv || '-F', price, 'failed', 'card', initcap(plan_ids[plan_idx]) || ' plan', t);
          if t + interval '3 days' > range_end then last_failed := true; exit; end if;
          t := t + interval '3 days';
        end if;
        insert into payments (customer_id, subscription_id, invoice_number, amount_cents, status, method, description, created_at)
        values (cid, sid, 'INV-' || inv, price,
                case when random() < .012 then 'refunded' else 'paid' end::payment_status,
                methods[1 + floor(random() * array_length(methods, 1))::int],
                initcap(plan_ids[plan_idx]) || ' plan · ' || case when yearly then 'yearly' else 'monthly' end, t);
      end if;

      t := t + interval '1 month';
      months_since := months_since + 1;
      exit when t > range_end;

      -- what happens during the next month
      churn_p := (array[.045, .025, .018, .01])[plan_idx];
      r := random();
      if r < churn_p then
        canceled := t;
        insert into subscription_events (customer_id, subscription_id, type, from_plan_id, mrr_delta_cents, occurred_at)
        values (cid, sid, 'churn', plan_ids[plan_idx], -mrr, t);
        exit;
      elsif r < churn_p + .035 and plan_idx < 4 then  -- upgrade to the next plan
        price := case when yearly then round((select price_yearly_cents from plans where id = plan_ids[plan_idx + 1]) / 12.0)::int
                      else (select price_monthly_cents from plans where id = plan_ids[plan_idx + 1]) end;
        insert into subscription_events (customer_id, subscription_id, type, from_plan_id, to_plan_id, mrr_delta_cents, occurred_at)
        values (cid, sid, 'upgrade', plan_ids[plan_idx], plan_ids[plan_idx + 1], price - mrr, t);
        plan_idx := plan_idx + 1; mrr := price;
      elsif r < churn_p + .045 and plan_idx > 1 then  -- downgrade
        price := case when yearly then round((select price_yearly_cents from plans where id = plan_ids[plan_idx - 1]) / 12.0)::int
                      else (select price_monthly_cents from plans where id = plan_ids[plan_idx - 1]) end;
        insert into subscription_events (customer_id, subscription_id, type, from_plan_id, to_plan_id, mrr_delta_cents, occurred_at)
        values (cid, sid, 'downgrade', plan_ids[plan_idx], plan_ids[plan_idx - 1], price - mrr, t);
        plan_idx := plan_idx - 1; mrr := price;
      end if;
    end loop;

    new_status := case when canceled is not null then 'canceled' when last_failed then 'past_due' else 'active' end;
    update subscriptions set
      plan_id = plan_ids[plan_idx], status = new_status, canceled_at = canceled,
      current_period_end = case when canceled is null then t end
    where id = sid;
    update customers set health_score = case
      when canceled is not null then 5 + floor(random() * 25)::int
      when last_failed then 25 + floor(random() * 25)::int
      else 60 + floor(random() * 41)::int end
    where id = cid;
  end loop;

  return format('Seeded %s customers, %s payments, %s revenue events up to %s',
    (select count(*) from customers), (select count(*) from payments),
    (select count(*) from subscription_events), as_of);
end $$;

-- Only the database owner may reseed (not visitors of the site)
revoke execute on function public.seed_demo_data(date, int) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke execute on function public.seed_demo_data(date, int) from anon, authenticated;
  end if;
end $$;

select public.seed_demo_data();

-- ===================== migrations/0004_overview.sql =====================
-- Metrica stage 2: data for the Overview screen.

-- MRR, paying customers, new and churned customers at evenly spaced points in time.
-- period: '7d' and '30d' -> one point per day, '90d' -> per week, '12m' -> per month.
-- Returns two periods (the current one and the one before it) so the app can compare them:
-- 2 * n + 1 points, oldest first; new/churned count what happened since the previous point.
create or replace function public.metrics_series(period text default '30d')
returns table (
  at timestamptz,
  mrr_cents bigint,
  paying_customers bigint,
  new_customers bigint,
  churned_customers bigint
)
language sql stable set search_path = public as $$
  with cfg as (
    select case period
             when '7d'  then interval '1 day'
             when '30d' then interval '1 day'
             when '90d' then interval '1 week'
             else interval '1 month' end as step,
           case period when '7d' then 7 when '30d' then 30 when '90d' then 13 else 12 end as n
  ),
  points as (
    select now() - cfg.step * k as at, cfg.step
    from cfg, generate_series(0, cfg.n * 2) k
  )
  select p.at,
    coalesce(sum(e.mrr_delta_cents) filter (where e.occurred_at <= p.at), 0)::bigint,
    (count(*) filter (where e.type = 'new' and e.occurred_at <= p.at)
      - count(*) filter (where e.type = 'churn' and e.occurred_at <= p.at))::bigint,
    count(*) filter (where e.type = 'new' and e.occurred_at > p.at - p.step and e.occurred_at <= p.at)::bigint,
    count(*) filter (where e.type = 'churn' and e.occurred_at > p.at - p.step and e.occurred_at <= p.at)::bigint
  from points p
  left join public.subscription_events e on e.type in ('new', 'upgrade', 'downgrade', 'churn', 'reactivation')
  group by p.at
  order by p.at
$$;

grant execute on function public.metrics_series(text) to anon, authenticated;

-- Payments with the customer and plan, newest first: the "Recent transactions" list
create or replace view public.payment_feed with (security_invoker = true) as
select pay.id, pay.invoice_number, pay.amount_cents, pay.currency, pay.status, pay.method,
  pay.description, pay.created_at,
  c.id as customer_id, c.name as customer_name, c.company, c.email, c.avatar_url, c.country_code,
  pl.name as plan_name
from public.payments pay
join public.customers c on c.id = pay.customer_id
left join public.subscriptions s on s.id = pay.subscription_id
left join public.plans pl on pl.id = s.plan_id;

grant select on public.payment_feed to anon, authenticated;

-- Tell the API to pick up the new function and view right away
notify pgrst, 'reload schema';

-- ===================== migrations/0005_customer_actions.sql =====================
-- Metrica stage 3: adding and changing customers.
-- Every function runs with the caller's rights (security invoker), so row level security
-- applies: only signed-in users can write. Visitors who are not signed in get "permission denied".

create sequence if not exists public.invoice_number_seq start 50001;
grant usage on sequence public.invoice_number_seq to authenticated;

-- Monthly value of a plan in cents
create or replace function public.plan_mrr_cents(p_plan text, p_interval public.billing_interval)
returns integer language sql stable set search_path = public as $$
  select case when p_interval = 'year' then round(price_yearly_cents / 12.0)::int else price_monthly_cents end
  from plans where id = p_plan
$$;

-- Charge the current plan once and return the payment id
create or replace function public.charge_subscription(p_subscription uuid)
returns uuid language plpgsql set search_path = public as $$
declare s subscriptions; pid uuid;
begin
  select * into s from subscriptions where id = p_subscription;
  insert into payments (customer_id, subscription_id, invoice_number, amount_cents, status, description)
  select s.customer_id, s.id, 'INV-' || nextval('invoice_number_seq'),
         case when s.billing_interval = 'year' then p.price_yearly_cents else p.price_monthly_cents end,
         'paid', p.name || ' plan · ' || case when s.billing_interval = 'year' then 'yearly' else 'monthly' end
  from plans p where p.id = s.plan_id
  returning id into pid;
  return pid;
end $$;

-- New customer with a subscription: a 14-day trial, or paying from today (first invoice is charged)
create or replace function public.create_customer(
  p_name text, p_email text, p_company text, p_country text, p_country_code text,
  p_plan text, p_interval public.billing_interval default 'month', p_seats int default 1,
  p_start_trial boolean default true, p_notes text default null
) returns uuid language plpgsql set search_path = public as $$
declare cid uuid; sid uuid;
begin
  insert into customers (name, email, company, country, country_code, notes, health_score)
  values (trim(p_name), lower(trim(p_email)), trim(p_company), p_country, upper(p_country_code), nullif(trim(p_notes), ''), 80)
  returning id into cid;

  insert into subscriptions (customer_id, plan_id, billing_interval, seats, status, trial_ends_at, current_period_end)
  values (cid, p_plan, p_interval, greatest(p_seats, 1),
          case when p_start_trial then 'trialing' else 'active' end::subscription_status,
          case when p_start_trial then now() + interval '14 days' end,
          case when p_start_trial then now() + interval '14 days'
               when p_interval = 'year' then now() + interval '1 year' else now() + interval '1 month' end)
  returning id into sid;

  if p_start_trial then
    insert into subscription_events (customer_id, subscription_id, type, to_plan_id)
    values (cid, sid, 'trial_started', p_plan);
  else
    insert into subscription_events (customer_id, subscription_id, type, to_plan_id, mrr_delta_cents)
    values (cid, sid, 'new', p_plan, plan_mrr_cents(p_plan, p_interval));
    perform charge_subscription(sid);
  end if;
  return cid;
end $$;

-- Contact details
create or replace function public.update_customer(
  p_id uuid, p_name text, p_email text, p_company text, p_country text, p_country_code text,
  p_notes text default null, p_health_score int default null
) returns void language plpgsql set search_path = public as $$
begin
  update customers set
    name = trim(p_name), email = lower(trim(p_email)), company = trim(p_company),
    country = p_country, country_code = upper(p_country_code), notes = nullif(trim(p_notes), ''),
    health_score = coalesce(p_health_score, health_score)
  where id = p_id;
  if not found then raise exception 'Customer not found or you are not allowed to change it'; end if;
end $$;

-- Change plan, billing interval or seats. For a paying customer this records an upgrade or
-- downgrade with the change in MRR; a trial just switches the plan it will start on.
create or replace function public.change_plan(
  p_customer uuid, p_plan text, p_interval public.billing_interval, p_seats int
) returns void language plpgsql set search_path = public as $$
declare s subscriptions; old_mrr int; new_mrr int;
begin
  select * into s from subscriptions where customer_id = p_customer order by created_at desc limit 1;
  if s.id is null then raise exception 'This customer has no subscription'; end if;
  if s.status = 'canceled' then raise exception 'The subscription is canceled. Reactivate it first'; end if;

  old_mrr := plan_mrr_cents(s.plan_id, s.billing_interval);
  new_mrr := plan_mrr_cents(p_plan, p_interval);
  update subscriptions set plan_id = p_plan, billing_interval = p_interval, seats = greatest(p_seats, 1)
  where id = s.id;

  if s.status in ('active', 'past_due') and new_mrr <> old_mrr then
    insert into subscription_events (customer_id, subscription_id, type, from_plan_id, to_plan_id, mrr_delta_cents)
    values (p_customer, s.id, case when new_mrr > old_mrr then 'upgrade' else 'downgrade' end::subscription_event_type,
            s.plan_id, p_plan, new_mrr - old_mrr);
  end if;
end $$;

-- Trial -> paying: records new MRR and charges the first invoice
create or replace function public.activate_subscription(p_customer uuid)
returns void language plpgsql set search_path = public as $$
declare s subscriptions;
begin
  select * into s from subscriptions where customer_id = p_customer order by created_at desc limit 1;
  if s.id is null then raise exception 'Customer not found'; end if;
  if s.status <> 'trialing' then raise exception 'Only a trial can be activated'; end if;
  update subscriptions set status = 'active', trial_ends_at = least(trial_ends_at, now()),
    current_period_end = now() + case when s.billing_interval = 'year' then interval '1 year' else interval '1 month' end
  where id = s.id;
  insert into subscription_events (customer_id, subscription_id, type, to_plan_id, mrr_delta_cents)
  values (p_customer, s.id, 'new', s.plan_id, plan_mrr_cents(s.plan_id, s.billing_interval));
  perform charge_subscription(s.id);
end $$;

-- Cancel: the MRR this customer brought in is recorded as churn
create or replace function public.cancel_subscription(p_customer uuid)
returns void language plpgsql set search_path = public as $$
declare s subscriptions;
begin
  select * into s from subscriptions where customer_id = p_customer order by created_at desc limit 1;
  if s.id is null then raise exception 'Customer not found'; end if;
  if s.status = 'canceled' then raise exception 'Already canceled'; end if;
  update subscriptions set status = 'canceled', canceled_at = now(), current_period_end = null where id = s.id;
  if s.status in ('active', 'past_due') then
    insert into subscription_events (customer_id, subscription_id, type, from_plan_id, mrr_delta_cents)
    values (p_customer, s.id, 'churn', s.plan_id, -plan_mrr_cents(s.plan_id, s.billing_interval));
  end if;
end $$;

-- Win a canceled customer back: reactivation MRR and a new invoice
create or replace function public.reactivate_subscription(p_customer uuid)
returns void language plpgsql set search_path = public as $$
declare s subscriptions;
begin
  select * into s from subscriptions where customer_id = p_customer order by created_at desc limit 1;
  if s.id is null then raise exception 'Customer not found'; end if;
  if s.status <> 'canceled' then raise exception 'Only a canceled subscription can be reactivated'; end if;
  update subscriptions set status = 'active', canceled_at = null,
    current_period_end = now() + case when s.billing_interval = 'year' then interval '1 year' else interval '1 month' end
  where id = s.id;
  insert into subscription_events (customer_id, subscription_id, type, to_plan_id, mrr_delta_cents)
  values (p_customer, s.id, 'reactivation', s.plan_id, plan_mrr_cents(s.plan_id, s.billing_interval));
  perform charge_subscription(s.id);
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'charge_subscription(uuid)',
    'create_customer(text,text,text,text,text,text,public.billing_interval,int,boolean,text)',
    'update_customer(uuid,text,text,text,text,text,text,int)',
    'change_plan(uuid,text,public.billing_interval,int)',
    'activate_subscription(uuid)', 'cancel_subscription(uuid)', 'reactivate_subscription(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
grant execute on function public.plan_mrr_cents(text, public.billing_interval) to anon, authenticated;

notify pgrst, 'reload schema';

-- ===================== migrations/0006_payment_actions.sql =====================
-- Metrica stage 4: refunds and retrying failed payments.
-- Like the customer functions, these run with the caller's rights: only signed-in users can use them.

-- Refund a paid payment. A refund of the latest payment of a monthly plan does not cancel the plan:
-- that is a separate decision (Cancel subscription in the customer profile).
create or replace function public.refund_payment(p_payment uuid)
returns void language plpgsql set search_path = public as $$
declare pay payments;
begin
  select * into pay from payments where id = p_payment;
  if pay.id is null then raise exception 'Payment not found'; end if;
  if pay.status <> 'paid' then raise exception 'Only paid payments can be refunded'; end if;
  update payments set status = 'refunded' where id = p_payment;
end $$;

-- Charge a failed payment again. In this demo the retry always succeeds:
-- the payment becomes paid and a past-due subscription becomes active again.
create or replace function public.retry_payment(p_payment uuid)
returns void language plpgsql set search_path = public as $$
declare pay payments;
begin
  select * into pay from payments where id = p_payment;
  if pay.id is null then raise exception 'Payment not found'; end if;
  if pay.status <> 'failed' then raise exception 'Only failed payments can be retried'; end if;
  update payments set status = 'paid' where id = p_payment;
  update subscriptions set status = 'active' where id = pay.subscription_id and status = 'past_due';
end $$;

do $$
declare f text;
begin
  foreach f in array array['refund_payment(uuid)', 'retry_payment(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';

-- ===================== migrations/0007_demo_reset.sql =====================
-- Metrica stage 5: keeping the public demo fresh.
-- The demo account is public, so anyone can change or delete the demo data. The data is also
-- anchored to the day it was generated. Both are fixed by generating it again:
-- by a signed-in user from Settings (at most once a minute), and every night by pg_cron.

create table if not exists public.demo_resets (
  id         bigint generated always as identity primary key,
  reset_at   timestamptz not null default now()
);
-- No policies: only the functions below (which run as the owner) can read or write it
alter table public.demo_resets enable row level security;

create or replace function public.reset_demo_data()
returns text language plpgsql security definer set search_path = public as $$
declare last timestamptz;
begin
  select max(reset_at) into last from demo_resets;
  if last > now() - interval '1 minute' then
    raise exception 'The demo data was reset less than a minute ago. Try again in a moment';
  end if;
  insert into demo_resets default values;
  return seed_demo_data();
end $$;

create or replace function public.last_demo_reset()
returns timestamptz language sql stable security definer set search_path = public as $$
  select max(reset_at) from demo_resets
$$;

revoke execute on function public.reset_demo_data() from public, anon;
grant execute on function public.reset_demo_data() to authenticated;
grant execute on function public.last_demo_reset() to anon, authenticated;

-- Nightly reset at 03:00 UTC, if the pg_cron extension is available (it is on Supabase).
-- Skipped without an error where it isn't.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('metrica-nightly-reset', '0 3 * * *', 'select public.reset_demo_data()');
  else
    raise notice 'pg_cron is not available: no nightly reset';
  end if;
exception when others then
  raise notice 'Could not schedule the nightly reset: %', sqlerrm;
end $$;

notify pgrst, 'reload schema';

