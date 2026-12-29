-- Store locator managed from HQ (Dec 2026). Run once in SQL Editor after schema.sql.
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text unique,                         -- stable key for the seeded placeholder rows
  name text not null,
  type text not null default 'Nutrition store',
  address text not null,
  area text,
  city text not null,
  state text not null,
  pincode text,
  phone text,
  hours text,
  lat double precision not null,
  lng double precision not null,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stores_city_idx on public.stores(city);
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'stores_touch') then
    create trigger stores_touch before update on public.stores for each row execute function public.touch_updated_at();
  end if;
end $$;

alter table public.stores enable row level security;
drop policy if exists "stores: public read" on public.stores;
create policy "stores: public read" on public.stores for select using (active or public.is_admin());
drop policy if exists "stores: admin write" on public.stores;
create policy "stores: admin write" on public.stores for all using (public.is_admin()) with check (public.is_admin());

-- Seed with the list the site shipped with (Transform HQ is real; the rest were placeholders —
-- edit or delete them from HQ → Stores).
insert into public.stores (slug, name, type, address, area, city, state, pincode, phone, hours, lat, lng, sort) values
  ('amd-hq', 'Transform HQ', 'Brand office · pickup by appointment', 'B-33 Suryavan Flats, Near Mother Dairy, Judges Bunglow Road, Bodakdev', 'Bodakdev', 'Ahmedabad', 'Gujarat', '380054', '', 'Mon–Sat 10:00–19:00', 23.0395, 72.5095, 0),
  ('amd-sg', 'Nutrition Point', 'Nutrition store', 'Shop 4, Shilp Corporate Park, SG Highway, Thaltej', 'Thaltej', 'Ahmedabad', 'Gujarat', '380059', '', 'Mon–Sun 10:00–22:00', 23.0511, 72.5133, 1),
  ('amd-satellite', 'Iron Temple Gym', 'Gym', 'Prahladnagar Road, Satellite', 'Satellite', 'Ahmedabad', 'Gujarat', '380015', '', 'Mon–Sat 06:00–22:00', 23.0131, 72.5120, 2),
  ('gnr-sector', 'Daily Fresh Supermart', 'Supermarket', 'Sector 11, Near Pathikashram', 'Sector 11', 'Gandhinagar', 'Gujarat', '382011', '', 'Mon–Sun 09:00–21:30', 23.2232, 72.6505, 3),
  ('sur-vesu', 'FitFuel Store', 'Nutrition store', 'VIP Road, Vesu', 'Vesu', 'Surat', 'Gujarat', '395007', '', 'Mon–Sat 10:00–21:00', 21.1452, 72.7718, 4),
  ('vad-alkapuri', 'Peak Performance Nutrition', 'Nutrition store', 'R.C. Dutt Road, Alkapuri', 'Alkapuri', 'Vadodara', 'Gujarat', '390007', '', 'Mon–Sat 10:00–21:00', 22.3119, 73.1720, 5),
  ('mum-bandra', 'The Protein Bar', 'Nutrition store', 'Linking Road, Bandra West', 'Bandra', 'Mumbai', 'Maharashtra', '400050', '', 'Mon–Sun 10:00–22:00', 19.0607, 72.8362, 6),
  ('pun-kp', 'Pulse Fitness Hub', 'Gym', 'North Main Road, Koregaon Park', 'Koregaon Park', 'Pune', 'Maharashtra', '411001', '', 'Mon–Sat 06:00–22:00', 18.5362, 73.8939, 7)
on conflict (slug) do nothing;
