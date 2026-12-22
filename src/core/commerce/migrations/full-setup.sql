-- Full database setup: 001 → 005 in one run. Paste the whole file into the Supabase SQL editor and click Run.
-- Safe on an empty project and safe to re-run: every step uses IF NOT EXISTS / OR REPLACE / DROP IF EXISTS.
-- Runs in one transaction: if any statement fails, nothing is applied.
-- Generated from the numbered files in this folder; edit those, not this one.

begin;

-- ===================== 001-orders.sql =====================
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

-- ===================== 002-fulfillment.sql =====================
-- Run after 001-orders.sql. Existing orders remain readable.
alter table public.orders add column if not exists subtotal_minor bigint;
alter table public.orders add column if not exists tax_minor bigint;
alter table public.orders add column if not exists tax_label text;
alter table public.orders add column if not exists tax_rate_bps integer;
alter table public.orders add column if not exists accepted_policies jsonb;
alter table public.orders add column if not exists fulfillment jsonb;
alter table public.orders add column if not exists production jsonb not null default '{}'::jsonb;
alter table public.orders add column if not exists events jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists cancellation_request text;
alter table public.orders add column if not exists revision integer not null default 0;
create table if not exists public.order_notifications (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id),
 revision integer not null,
 payload jsonb not null,
 state text not null default 'pending' check (state in ('pending','sending','sent','failed')),
 attempts integer not null default 0,
 created_at timestamptz not null default now(),
 sent_at timestamptz,
 locked_at timestamptz,
 unique(order_id,revision)
);
alter table public.order_notifications enable row level security;
revoke all on public.order_notifications from anon, authenticated;
create or replace function public.record_order_event() returns trigger language plpgsql set search_path = '' as $$
begin
 if TG_OP = 'INSERT' then
  new.revision := 0;
  new.events := jsonb_build_array(jsonb_build_object('id',new.revision,'at',now(),'status',new.status,'payment_status',new.payment_status,'note',''));
 else
  new.revision := old.revision + 1;
  new.events := old.events || jsonb_build_array(jsonb_build_object('id',new.revision,'at',now(),'status',new.status,'payment_status',new.payment_status,'note',case when new.cancellation_request is distinct from old.cancellation_request then 'cancellation_requested' else '' end));
 end if;
 return new;
end $$;
drop trigger if exists order_event_before_write on public.orders;
create trigger order_event_before_write before insert or update on public.orders for each row execute function public.record_order_event();
create or replace function public.queue_order_notification() returns trigger language plpgsql set search_path = '' as $$
begin
 if TG_OP = 'UPDATE' and new.status = old.status and new.payment_status = old.payment_status and (new.production->>'readyDate') is not distinct from (old.production->>'readyDate') and new.cancellation_request is not distinct from old.cancellation_request then return new; end if;
 insert into public.order_notifications(order_id, revision, payload) values(new.id,new.revision,jsonb_build_object('orderId',new.id,'invoiceNumber',new.invoice_number,'email',new.customer->>'email','status',new.status,'paymentStatus',new.payment_status,'readyDate',new.production->>'readyDate'));
 return new;
end $$;
drop trigger if exists order_notification_after_write on public.orders;
create trigger order_notification_after_write after insert or update on public.orders for each row execute function public.queue_order_notification();

-- Direct customer database reads exclude internal production and payment notes.
revoke select on public.orders from authenticated;
grant select(id,invoice_number,created_at,user_id,status,payment_status,currency,total_minor,customer,items,business,lead_days,fulfillment,events,cancellation_request,subtotal_minor,tax_minor,tax_label,tax_rate_bps) on public.orders to authenticated;

-- ===================== 003-reviews.sql =====================
create table if not exists public.product_reviews (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id),
 user_id text not null,
 sku text not null,
 rating integer not null check(rating between 1 and 5),
 display_name text not null check(length(display_name) between 1 and 50),
 body text not null check(length(body) between 10 and 2000),
 created_at timestamptz not null default now(),
 unique(order_id,sku)
);
create index if not exists product_reviews_sku_created on public.product_reviews(sku,created_at desc);
alter table public.product_reviews enable row level security;
revoke all on public.product_reviews from anon,authenticated;
-- Server checks paid/completed ownership before writing. Public API excludes identity/order IDs.

-- ===================== 004-delivery.sql =====================
-- Run after 003-reviews.sql. Address and delivery fee are stored in existing JSON snapshots.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
 check (status in ('received','confirmed','queued','printing','quality_check','ready','dispatched','completed','cancelled'));

-- ===================== 005-launch-operations.sql =====================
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

commit;

-- Refresh the Data API schema cache so the new tables are visible at once.
notify pgrst, 'reload schema';
