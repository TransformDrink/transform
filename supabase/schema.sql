-- Transform Performance Energy — Supabase schema
-- Run this once in Supabase → SQL Editor. Safe to re-run (idempotent where possible).

create extension if not exists "pgcrypto";

-- ---------- profiles (1:1 with auth.users) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  address_line text,
  city text,
  pincode text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- auto-create a profile when a user signs up (Google or email)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- is the current user an admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  variant text not null default 'Citrus Blue',
  pack_size int not null,               -- cans per pack
  price_inr numeric(10,2),              -- null = price not announced yet
  compare_at_inr numeric(10,2),
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.products (name, pack_size, sort) values
  ('Single can', 1, 1),
  ('Pack of 6', 6, 2),
  ('Pack of 12', 12, 3),
  ('Pack of 24', 24, 4)
on conflict do nothing;

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','paid','packed','shipped','delivered','cancelled','refunded')),
  items jsonb not null default '[]'::jsonb,   -- [{product_id, name, pack_size, qty, price_inr}]
  subtotal_inr numeric(10,2) not null default 0,
  shipping_inr numeric(10,2) not null default 0,
  total_inr numeric(10,2) not null default 0,
  payment_ref text,                            -- Razorpay payment id
  shipping_address jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);

-- ---------- subscriptions ----------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id),
  status text not null default 'active' check (status in ('active','paused','cancelled')),
  interval_days int not null default 30,
  next_delivery date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_user_idx on public.subscriptions(user_id);

-- ---------- contact form ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new','read','replied','archived')),
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------- updated_at helper ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'profiles_touch') then
    create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'orders_touch') then
    create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'subscriptions_touch') then
    create trigger subscriptions_touch before update on public.subscriptions for each row execute function public.touch_updated_at();
  end if;
end $$;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.subscriptions enable row level security;
alter table public.contact_messages enable row level security;

-- profiles
drop policy if exists "profiles: own read" on public.profiles;
create policy "profiles: own read" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "profiles: own update" on public.profiles;
create policy "profiles: own update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles for update using (public.is_admin());

-- products: public read, admin write
drop policy if exists "products: public read" on public.products;
create policy "products: public read" on public.products for select using (true);
drop policy if exists "products: admin write" on public.products;
create policy "products: admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- orders: own read, admin all
drop policy if exists "orders: own read" on public.orders;
create policy "orders: own read" on public.orders for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "orders: own insert" on public.orders;
create policy "orders: own insert" on public.orders for insert with check (auth.uid() = user_id);
drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update" on public.orders for update using (public.is_admin());

-- subscriptions: own read/update, admin all
drop policy if exists "subs: own read" on public.subscriptions;
create policy "subs: own read" on public.subscriptions for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "subs: own update" on public.subscriptions;
create policy "subs: own update" on public.subscriptions for update using (auth.uid() = user_id or public.is_admin());
drop policy if exists "subs: own insert" on public.subscriptions;
create policy "subs: own insert" on public.subscriptions for insert with check (auth.uid() = user_id or public.is_admin());

-- contact: anyone can insert, only admin can read/update
drop policy if exists "contact: public insert" on public.contact_messages;
create policy "contact: public insert" on public.contact_messages for insert with check (true);
drop policy if exists "contact: admin read" on public.contact_messages;
create policy "contact: admin read" on public.contact_messages for select using (public.is_admin());
drop policy if exists "contact: admin update" on public.contact_messages;
create policy "contact: admin update" on public.contact_messages for update using (public.is_admin());

-- ---------- make yourself admin (run after first sign-in) ----------
-- update public.profiles set role = 'admin' where email = 'info@drinktransform.com';
