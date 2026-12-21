-- Distributor Connect enquiries. Run once in the Supabase SQL editor (after schema.sql).
create table if not exists public.distributor_enquiries (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  state text,
  business_type text not null,
  coverage text,
  brands text,
  volume text,
  gstin text,
  message text,
  status text not null default 'new' check (status in ('new','contacted','qualified','closed')),
  created_at timestamptz not null default now()
);

alter table public.distributor_enquiries enable row level security;

drop policy if exists "distributors: public insert" on public.distributor_enquiries;
create policy "distributors: public insert" on public.distributor_enquiries for insert with check (true);
drop policy if exists "distributors: admin read" on public.distributor_enquiries;
create policy "distributors: admin read" on public.distributor_enquiries for select using (public.is_admin());
drop policy if exists "distributors: admin update" on public.distributor_enquiries;
create policy "distributors: admin update" on public.distributor_enquiries for update using (public.is_admin());

create index if not exists distributor_enquiries_created_idx on public.distributor_enquiries (created_at desc);
