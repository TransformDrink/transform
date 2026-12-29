-- Subscriptions on Razorpay autopay (Dec 2026). Run once in SQL Editor after schema.sql, pricing.sql, coupons.sql.
-- Each subscription is a Razorpay Subscription (UPI Autopay / card mandate). Razorpay charges every cycle and
-- calls our webhook; the webhook creates a paid order and books the courier.

-- Razorpay plans are created once per (pack, interval, amount) and remembered here.
create table if not exists public.razorpay_plans (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  interval_days int not null,
  amount_paise int not null,
  plan_id text not null unique,
  created_at timestamptz not null default now(),
  unique (product_id, interval_days, amount_paise)
);
alter table public.razorpay_plans enable row level security;
drop policy if exists "plans: admin" on public.razorpay_plans;
create policy "plans: admin" on public.razorpay_plans for all using (public.is_admin()) with check (public.is_admin());

-- subscriptions: link to Razorpay and remember what to deliver each cycle
alter table public.subscriptions add column if not exists razorpay_subscription_id text unique;
alter table public.subscriptions add column if not exists plan_id text;
alter table public.subscriptions add column if not exists razorpay_status text;       -- raw status from Razorpay (created, authenticated, active, pending, halted, paused, cancelled, completed, expired)
alter table public.subscriptions add column if not exists items jsonb;                -- [{product_id, name, pack_size, qty, price_inr, mode}]
alter table public.subscriptions add column if not exists shipping_address jsonb;
alter table public.subscriptions add column if not exists shipping_inr numeric(10,2) not null default 0;
alter table public.subscriptions add column if not exists coupon_code text;
alter table public.subscriptions add column if not exists discount_inr numeric(10,2) not null default 0;
alter table public.subscriptions add column if not exists paid_count int not null default 0;
alter table public.subscriptions add column if not exists last_payment_at timestamptz;
alter table public.subscriptions add column if not exists short_url text;
alter table public.subscriptions drop constraint if exists subscriptions_status_check;
alter table public.subscriptions add constraint subscriptions_status_check
  check (status in ('created','active','paused','halted','cancelled','completed','expired'));
create index if not exists subscriptions_rzp_idx on public.subscriptions(razorpay_subscription_id);

-- orders: each cycle's delivery is an order linked to its subscription
alter table public.orders add column if not exists subscription_id uuid references public.subscriptions(id) on delete set null;
alter table public.orders add column if not exists razorpay_subscription_id text;
create index if not exists orders_sub_idx on public.orders(subscription_id);
