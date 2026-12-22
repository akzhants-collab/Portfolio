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
