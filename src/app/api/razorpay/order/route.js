import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { razorpay } from '@/lib/razorpay/server';
import { quote } from '@/lib/pricing';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/order
 * body: { product_id, qty, subscribe }
 * Creates a Razorpay order from server-side prices and a pending row in `orders`.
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

  const { data: profile } = await supabase.from('profiles').select('full_name, phone, address_line, city, pincode').eq('id', user.id).single();

  const { data: order, error: dbErr } = await supabase.from('orders').insert({
    user_id: user.id,
    status: 'pending',
    items: [{ product_id: product.id, name: `${product.name} · ${product.variant}`, pack_size: product.pack_size, qty, price_inr: q.price, mrp_inr: q.mrp, mode: q.mode }],
    subtotal_inr: subtotal,
    shipping_inr: shipping,
    total_inr: total,
    shipping_address: profile ? { name: profile.full_name, phone: profile.phone, line: profile.address_line, city: profile.city, pincode: profile.pincode } : null,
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
      notes: { order_id: order.id, user_id: user.id, product: product.name, qty: String(qty), subscribe: String(subscribe), interval_days: String(subscribe ? intervalDays : '') },
    });
  } catch (e) {
    const status = e?.statusCode === 401 ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? 'Payment gateway authentication failed.' : 'Payment gateway error. Please try again.' }, { status });
  }

  // RLS only lets admins update orders, so link the Razorpay order with the service-role client.
  const { error: linkErr } = await createAdminClient().from('orders').update({ razorpay_order_id: rzpOrder.id }).eq('id', order.id);
  if (linkErr) return NextResponse.json({ error: 'Could not start the order.' }, { status: 500 });

  return NextResponse.json({
    order_id: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    prefill: { name: profile?.full_name || '', email: user.email || '', contact: profile?.phone || '' },
    description: `${product.name} (${product.pack_size} cans) × ${qty}${subscribe ? ' · subscription, first delivery' : ''}`,
  });
}
