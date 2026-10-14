-- Run after 004-delivery.sql. Existing order request IDs remain valid.
alter table public.orders add column if not exists request_hash text
 check (request_hash is null or request_hash ~ '^[a-f0-9]{64}$');

-- Atomic quotas shared by all application replicas; browser roles have no access.
create table if not exists public.commerce_request_limits (
 bucket_key text primary key,
 window_start timestamptz not null,
 requests integer not null check (requests > 0)
);
alter table public.commerce_request_limits enable row level security;
revoke all on public.commerce_request_limits from public, anon, authenticated;
create or replace function public.consume_commerce_quota(bucket text, quota integer)
 returns boolean language plpgsql security definer set search_path = '' as $$
declare
 current_window timestamptz := date_trunc('minute', clock_timestamp());
 used integer;
begin
 if bucket !~ '^[a-f0-9]{64}$' or quota < 1 or quota > 1000 then raise exception 'Invalid quota'; end if;
 insert into public.commerce_request_limits as limits(bucket_key, window_start, requests)
 values(bucket, current_window, 1)
 on conflict(bucket_key) do update set
 requests = case when limits.window_start = current_window then least(limits.requests + 1, 1001) else 1 end,
 window_start = current_window
 returning requests into used;
 return used <= quota;
end $$;
revoke all on function public.consume_commerce_quota(text, integer) from public, anon, authenticated;
grant execute on function public.consume_commerce_quota(text, integer) to service_role;
-- Maintenance endpoint may remove expired rows; no raw IPs or identities are stored.
create index if not exists commerce_request_limits_window on public.commerce_request_limits(window_start);

-- Bound admin results while allowing search across all orders. Execute as service role only.
create or replace function public.search_studio_orders(search_term text, page_number integer)
 returns jsonb language sql stable set search_path = '' as $$
 with matches as (
  select * from public.orders
  where position(lower(left(search_term,120)) in lower(
   invoice_number || ' ' || coalesce(customer->>'name','') || ' ' || coalesce(customer->>'email','') || ' ' || coalesce(customer->>'phone','') || ' ' || coalesce(customer->'deliveryAddress'->>'city','') || ' ' || coalesce(customer->'deliveryAddress'->>'district','') || ' ' || coalesce(customer->'deliveryAddress'->>'street','') || ' ' || items::text
  )) > 0
 ), page as (
  select * from matches order by created_at desc, id desc limit 50 offset (greatest(1,least(page_number,10000))-1)*50
 )
 select jsonb_build_object('orders',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb),'total',(select count(*) from matches));
$$;
revoke all on function public.search_studio_orders(text, integer) from public, anon, authenticated;
grant execute on function public.search_studio_orders(text, integer) to service_role;
