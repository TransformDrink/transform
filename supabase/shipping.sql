-- iThink Logistics shipping: run once in Supabase SQL Editor.

-- Shipment details per order (filled automatically when a payment is confirmed).
alter table public.orders add column if not exists awb text;
alter table public.orders add column if not exists courier text;
alter table public.orders add column if not exists tracking_url text;
alter table public.orders add column if not exists shipment_status text;   -- created | failed
alter table public.orders add column if not exists shipment_error text;
alter table public.orders add column if not exists shipped_at timestamptz;
create index if not exists orders_awb_idx on public.orders(awb);

-- Parcel size per pack, used for courier booking. Edit from /admin/products.
alter table public.products add column if not exists weight_kg numeric(6,2);
alter table public.products add column if not exists length_cm numeric(6,1);
alter table public.products add column if not exists width_cm numeric(6,1);
alter table public.products add column if not exists height_cm numeric(6,1);

-- Starting estimates (330 ml can ≈ 0.37 kg incl. packaging). Adjust to the real cartons.
update public.products set weight_kg = 2.3,  length_cm = 21, width_cm = 14, height_cm = 14 where pack_size = 6  and weight_kg is null;
update public.products set weight_kg = 4.5,  length_cm = 27, width_cm = 21, height_cm = 14 where pack_size = 12 and weight_kg is null;
update public.products set weight_kg = 9.0,  length_cm = 40, width_cm = 27, height_cm = 14 where pack_size = 24 and weight_kg is null;
update public.products set weight_kg = 0.4,  length_cm = 7,  width_cm = 7,  height_cm = 15 where pack_size = 1  and weight_kg is null;
