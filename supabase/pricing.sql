-- Pricing & subscription brief (Dec 2026). Run once in SQL Editor after schema.sql + razorpay.sql.
alter table public.products add column if not exists mrp_inr numeric(10,2);          -- MRP total for the pack (₹120 × cans)
alter table public.products add column if not exists sub_price_inr numeric(10,2);    -- subscription price per delivery (null = no subscription)
alter table public.products add column if not exists sub_intervals int[] default '{}'; -- allowed delivery intervals in days
alter table public.products add column if not exists badge text;                     -- e.g. "Best value per can"

-- single can is not sold online
update public.products set active = false where pack_size = 1;

-- upsert the three packs
insert into public.products (name, variant, pack_size, mrp_inr, price_inr, sub_price_inr, sub_intervals, badge, active, sort)
values
  ('Pack of 6',  'Citrus Blue', 6,  720,  699,  null, '{}',      null,                 true, 1),
  ('Pack of 12', 'Citrus Blue', 12, 1440, 1296, 1224, '{14,30}', null,                 true, 2),
  ('Pack of 24', 'Citrus Blue', 24, 2880, 2448, 2304, '{30}',    'Best value per can', true, 3)
on conflict do nothing;

-- if the packs already existed from schema.sql, fill their prices
update public.products set mrp_inr = 720,  price_inr = 699,  sub_price_inr = null, sub_intervals = '{}',      badge = null                 where pack_size = 6;
update public.products set mrp_inr = 1440, price_inr = 1296, sub_price_inr = 1224, sub_intervals = '{14,30}', badge = null                 where pack_size = 12;
update public.products set mrp_inr = 2880, price_inr = 2448, sub_price_inr = 2304, sub_intervals = '{30}',    badge = 'Best value per can' where pack_size = 24;

-- remove accidental duplicates (keep lowest sort/oldest per pack size)
delete from public.products p using public.products q
  where p.pack_size = q.pack_size and p.active and q.active and p.created_at > q.created_at;

-- subscriptions: remember the price locked at signup
alter table public.subscriptions add column if not exists price_inr numeric(10,2);
alter table public.subscriptions add column if not exists qty int not null default 1;
