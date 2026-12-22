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
