-- Run in the Supabase SQL editor. There is deliberately no products table.
create sequence if not exists public.invoice_number_seq;
create table if not exists public.business_settings (
 id text primary key check (id = 'store'), value jsonb not null
);
create table if not exists public.orders (
 id uuid primary key,
 invoice_number text not null unique default ('LIT-' || lpad(nextval('public.invoice_number_seq')::text, 8, '0')),
 user_id text not null,
 request_id uuid not null,
 created_at timestamptz not null default now(),
 status text not null default 'received' check (status in ('received','confirmed','queued','printing','quality_check','ready','completed','cancelled')),
 payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
 currency text not null default 'NPR' check (currency = 'NPR'),
 total_minor bigint not null check (total_minor > 0),
 customer jsonb not null, items jsonb not null, business jsonb not null,
 lead_days integer not null check (lead_days >= 0),
 unique(user_id, request_id)
);
create index if not exists orders_user_created on public.orders(user_id,created_at desc);
alter table public.orders enable row level security;
alter table public.business_settings enable row level security;
drop policy if exists "Read own orders" on public.orders;
create policy "Read own orders" on public.orders for select to authenticated
 using (user_id = (select auth.jwt()->>'sub'));
-- No browser INSERT/UPDATE policies: server recomputes prices and verifies rights.
revoke all on public.business_settings from anon, authenticated;
revoke all on public.orders from anon;
revoke insert, update, delete on public.orders from authenticated;
grant select on public.orders to authenticated;
-- Configure value through SQL editor/service role after confirming your actual rates:
-- {"pricing":{"materialPerGram":0,"machinePerHour":0,"setup":0,"markupPercent":0,"minimum":0,"leadDays":0},
--  "business":{"name":"YOUR BUSINESS","address":"YOUR PICKUP ADDRESS","email":"YOUR EMAIL"},
--  "approvedModelIds":[]}
-- approvedModelIds is commercial-rights approval only, not a stored product catalog.
