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
