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
