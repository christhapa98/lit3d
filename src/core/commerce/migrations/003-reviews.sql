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
