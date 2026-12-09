-- Razorpay integration: link each order to its Razorpay order id. Run once in SQL Editor.
alter table public.orders add column if not exists razorpay_order_id text unique;
create index if not exists orders_rzp_idx on public.orders(razorpay_order_id);
