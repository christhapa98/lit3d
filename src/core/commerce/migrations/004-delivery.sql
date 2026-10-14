-- Run after 003-reviews.sql. Address and delivery fee are stored in existing JSON snapshots.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
 check (status in ('received','confirmed','queued','printing','quality_check','ready','dispatched','completed','cancelled'));
