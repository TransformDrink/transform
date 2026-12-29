-- Guest checkout (Dec 2026). Run once in the SQL Editor after schema.sql.
-- Orders no longer need a signed-in customer: a guest order is created with user_id null and the
-- customer's email, then attached to an account (found or created by email) once it is paid.
alter table public.orders alter column user_id drop not null;
alter table public.orders add column if not exists email text;
create index if not exists orders_email_idx on public.orders (lower(email));
-- "orders: own read" (auth.uid() = user_id or is_admin()) already hides guest rows from everyone but HQ.

-- Cash on delivery (Magic Checkout): a COD order is 'placed' (confirmed, cash to collect) rather than 'paid'.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending','placed','paid','packed','shipped','delivered','cancelled','refunded'));
