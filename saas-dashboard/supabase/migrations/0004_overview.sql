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
