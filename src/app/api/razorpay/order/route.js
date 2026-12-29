import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { razorpay } from '@/lib/razorpay/server';
import { quote } from '@/lib/pricing';
import { normalizeAddress, validateAddress } from '@/lib/address';
import { expireStalePendingOrders, findReusablePendingOrder } from '@/lib/orders';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/order
 * body: { product_id, qty, mode, interval_days, address: { full_name, phone, address_line, city, pincode } }
 * Validates the delivery address, saves it to the profile, then creates a Razorpay order
 * from server-side prices and a pending row in `orders` with the address snapshotted.
 */
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const subscribe = body.mode === 'subscribe' || Boolean(body.subscribe);
  const intervalDays = parseInt(body.interval_days, 10) || 30;
  const clampQty = (n) => Math.min(Math.max(parseInt(n, 10) || 1, 1), 20);

  // Lines: either { items: [{product_id, qty}] } (cart, one-time) or legacy { product_id, qty } (product page).
  const wanted = Array.isArray(body.items) && body.items.length
    ? body.items.map((i) => ({ product_id: i.product_id, qty: clampQty(i.qty) }))
    : [{ product_id: body.product_id, qty: clampQty(body.qty) }];
  if (subscribe && wanted.length !== 1) return NextResponse.json({ error: 'Subscriptions are one pack at a time.' }, { status: 400 });
  const ids = [...new Set(wanted.map((w) => w.product_id).filter(Boolean))];
  if (!ids.length) return NextResponse.json({ error: 'Nothing to order.' }, { status: 400 });

  const { data: prods } = await supabase.from('products').select('*').in('id', ids).eq('active', true);
  const byId = Object.fromEntries((prods || []).map((p) => [p.id, p]));
  const lines = [];
  for (const w of wanted) {
    const product = byId[w.product_id];
    if (!product) return NextResponse.json({ error: 'Pack not found.' }, { status: 400 });
    if (subscribe && (product.sub_price_inr == null || !(product.sub_intervals || []).includes(intervalDays))) {
      return NextResponse.json({ error: 'Subscription is not available for this pack.' }, { status: 400 });
    }
    const q = quote(product, { mode: subscribe ? 'subscribe' : 'once', qty: w.qty });
    if (!q) return NextResponse.json({ error: `${product.name} is not priced yet.` }, { status: 400 });
    lines.push({ product, qty: w.qty, q });
  }
  const product = lines[0].product, qty = lines[0].qty, q = lines[0].q;

  const subtotal = lines.reduce((s, l) => s + l.q.subtotal, 0);
  const shipping = q.shipping;
  const total = subtotal + shipping;
  const amountPaise = Math.round(total * 100);
  if (amountPaise < 100) return NextResponse.json({ error: 'Amount must be at least ₹1.' }, { status: 400 });

  // Delivery address is required: validate, then persist to the profile so it's prefilled next time.
  const address = normalizeAddress(body.address || {});
  const errs = validateAddress(address);
  const firstBad = Object.keys(errs)[0];
  if (firstBad) return NextResponse.json({ error: errs[firstBad], field: firstBad }, { status: 400 });
  const { error: profErr } = await supabase.from('profiles').update(address).eq('id', user.id);
  if (profErr) return NextResponse.json({ error: 'Could not save your delivery address.' }, { status: 500 });

  const admin = createAdminClient();
  const items = lines.map((l) => ({ product_id: l.product.id, name: `${l.product.name} · ${l.product.variant}`, pack_size: l.product.pack_size, qty: l.qty, price_inr: l.q.price, mrp_inr: l.q.mrp, mode: l.q.mode }));
  const shippingAddress = { name: address.full_name, phone: address.phone, line: address.address_line, city: address.city, pincode: address.pincode };
  const notes = subscribe ? JSON.stringify({ subscribe: true, interval_days: intervalDays, price_inr: q.price, qty }) : null;

  // A retry after a closed popup or a declined payment reuses the pending order (and its
  // Razorpay order) instead of leaving a second pending row behind. Stale ones are cancelled first.
  await expireStalePendingOrders(admin);
  const prior = await findReusablePendingOrder(admin, { userId: user.id, items, totalInr: total, intervalDays });
  let orderId = null, rzpOrderId = null;
  if (prior) {
    let rzpStatus = null;
    try { rzpStatus = (await razorpay().orders.fetch(prior.razorpay_order_id))?.status; } catch { rzpStatus = null; }
    if (rzpStatus && rzpStatus !== 'paid') {
      await admin.from('orders').update({ shipping_address: shippingAddress, notes }).eq('id', prior.id);
      orderId = prior.id; rzpOrderId = prior.razorpay_order_id;
    }
  }

  if (!orderId) {
    const { data: order, error: dbErr } = await supabase.from('orders').insert({
      user_id: user.id,
      status: 'pending',
      items,
      subtotal_inr: subtotal,
      shipping_inr: shipping,
      total_inr: total,
      shipping_address: shippingAddress,
      notes,
    }).select('id').single();
    if (dbErr) return NextResponse.json({ error: 'Could not start the order.' }, { status: 500 });

    let rzpOrder;
    try {
      rzpOrder = await razorpay().orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: order.id,
        payment_capture: 1,
        notes: { order_id: order.id, user_id: user.id, product: lines.map((l) => `${l.product.name} x${l.qty}`).join(', ').slice(0, 250), qty: String(lines.reduce((s, l) => s + l.qty, 0)), subscribe: String(subscribe), interval_days: String(subscribe ? intervalDays : ''), ship_to: `${address.full_name}, ${address.address_line}, ${address.city} ${address.pincode}`, phone: address.phone },
      });
    } catch (e) {
      // Don't leave a dangling pending order when the gateway refused to create one.
      await admin.from('orders').delete().eq('id', order.id);
      const authFail = e?.statusCode === 401;
      return NextResponse.json({ error: authFail ? 'Payment gateway authentication failed.' : 'Payment gateway error. Please try again.' }, { status: 502 });
    }

    // RLS only lets admins update orders, so link the Razorpay order with the service-role client.
    const { error: linkErr } = await admin.from('orders').update({ razorpay_order_id: rzpOrder.id }).eq('id', order.id);
    if (linkErr) return NextResponse.json({ error: 'Could not start the order.' }, { status: 500 });
    orderId = order.id; rzpOrderId = rzpOrder.id;
  }

  return NextResponse.json({
    order_id: rzpOrderId,
    amount: amountPaise,
    currency: 'INR',
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    prefill: { name: address.full_name, email: user.email || '', contact: `+91${address.phone}` },
    notes: { order_id: orderId },
    description: lines.length === 1
      ? `${product.name} (${product.pack_size} cans) × ${qty}${subscribe ? ' · subscription, first delivery' : ''}`
      : `${lines.length} packs · ${lines.reduce((s, l) => s + l.qty, 0)} items`,
  });
}
