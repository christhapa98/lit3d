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
