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
