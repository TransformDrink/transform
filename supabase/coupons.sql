-- Discount codes. Run once in Supabase → SQL Editor (after schema.sql).
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,                                   -- stored upper-case, e.g. SAVE10
  kind text not null check (kind in ('percent','flat')),       -- percent of subtotal, or flat rupees
  value numeric(10,2) not null check (value > 0),              -- 10 = 10 % or ₹10
  min_order_inr numeric(10,2) not null default 0,              -- subtotal needed before the code works
  max_discount_inr numeric(10,2),                              -- cap for percent codes (null = no cap)
  max_uses int,                                                -- total redemptions allowed (null = unlimited)
  used_count int not null default 0,
  per_user_limit int,                                          -- redemptions per customer (null = unlimited)
  applies_to text not null default 'all' check (applies_to in ('all','once','subscribe')),
  starts_at timestamptz,
  expires_at timestamptz,
  active boolean not null default true,
  note text,
  created_at timestamptz not null default now()
);
alter table public.coupons enable row level security;
drop policy if exists "coupons: admin all" on public.coupons;
create policy "coupons: admin all" on public.coupons for all using (public.is_admin()) with check (public.is_admin());
-- Customers never read coupons directly: checkout validates server-side with the service role.

alter table public.orders add column if not exists coupon_code text;
alter table public.orders add column if not exists discount_inr numeric(10,2) not null default 0;

-- Atomic redemption counter, called by the server once an order is paid.
create or replace function public.coupon_redeem(p_code text) returns void
language sql security definer set search_path = public as $$
  update public.coupons set used_count = used_count + 1 where code = p_code;
$$;
