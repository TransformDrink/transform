import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { razorpay } from '@/lib/razorpay/server';
import { quote } from '@/lib/pricing';
import { normalizeAddress, validateAddress } from '@/lib/address';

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
  const qty = Math.min(Math.max(parseInt(body.qty, 10) || 1, 1), 20);
  const subscribe = body.mode === 'subscribe' || Boolean(body.subscribe);
  const intervalDays = parseInt(body.interval_days, 10) || 30;

  const { data: product } = await supabase.from('products').select('*').eq('id', body.product_id).eq('active', true).single();
  if (!product) return NextResponse.json({ error: 'Pack not found.' }, { status: 400 });
  if (subscribe && (product.sub_price_inr == null || !(product.sub_intervals || []).includes(intervalDays))) {
    return NextResponse.json({ error: 'Subscription is not available for this pack.' }, { status: 400 });
  }
  const q = quote(product, { mode: subscribe ? 'subscribe' : 'once', qty });
  if (!q) return NextResponse.json({ error: 'This pack is not priced yet.' }, { status: 400 });

  const subtotal = q.subtotal, shipping = q.shipping, total = q.total;
  const amountPaise = Math.round(total * 100);
  if (amountPaise < 100) return NextResponse.json({ error: 'Amount must be at least ₹1.' }, { status: 400 });

  // Delivery address is required: validate, then persist to the profile so it's prefilled next time.
  const address = normalizeAddress(body.address || {});
  const errs = validateAddress(address);
  const firstBad = Object.keys(errs)[0];
  if (firstBad) return NextResponse.json({ error: errs[firstBad], field: firstBad }, { status: 400 });
  const { error: profErr } = await supabase.from('profiles').update(address).eq('id', user.id);
  if (profErr) return NextResponse.json({ error: 'Could not save your delivery address.' }, { status: 500 });

  const { data: order, error: dbErr } = await supabase.from('orders').insert({
    user_id: user.id,
    status: 'pending',
    items: [{ product_id: product.id, name: `${product.name} · ${product.variant}`, pack_size: product.pack_size, qty, price_inr: q.price, mrp_inr: q.mrp, mode: q.mode }],
    subtotal_inr: subtotal,
    shipping_inr: shipping,
    total_inr: total,
    shipping_address: { name: address.full_name, phone: address.phone, line: address.address_line, city: address.city, pincode: address.pincode },
    notes: subscribe ? JSON.stringify({ subscribe: true, interval_days: intervalDays, price_inr: q.price, qty }) : null,
  }).select('id').single();
  if (dbErr) return NextResponse.json({ error: 'Could not start the order.' }, { status: 500 });

  let rzpOrder;
  try {
    rzpOrder = await razorpay().orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: order.id,
      payment_capture: 1,
      notes: { order_id: order.id, user_id: user.id, product: product.name, qty: String(qty), subscribe: String(subscribe), interval_days: String(subscribe ? intervalDays : ''), ship_to: `${address.full_name}, ${address.address_line}, ${address.city} ${address.pincode}`, phone: address.phone },
    });
  } catch (e) {
    // Don't leave a dangling pending order when the gateway refused to create one.
    await createAdminClient().from('orders').delete().eq('id', order.id);
    const authFail = e?.statusCode === 401;
    return NextResponse.json({ error: authFail ? 'Payment gateway authentication failed.' : 'Payment gateway error. Please try again.' }, { status: 502 });
  }

  // RLS only lets admins update orders, so link the Razorpay order with the service-role client.
  const { error: linkErr } = await createAdminClient().from('orders').update({ razorpay_order_id: rzpOrder.id }).eq('id', order.id);
  if (linkErr) return NextResponse.json({ error: 'Could not start the order.' }, { status: 500 });

  return NextResponse.json({
    order_id: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    prefill: { name: address.full_name, email: user.email || '', contact: `+91${address.phone}` },
    notes: { order_id: order.id },
    description: `${product.name} (${product.pack_size} cans) × ${qty}${subscribe ? ' · subscription, first delivery' : ''}`,
  });
}
