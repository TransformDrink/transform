import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { razorpay } from '@/lib/razorpay/server';
import { normalizeAddress, validateAddress } from '@/lib/address';
import { expireStalePendingOrders, findReusablePendingOrder } from '@/lib/orders';
import { buildLines } from '@/lib/checkoutLines';
import { normalizeCode, validateCoupon } from '@/lib/coupons';
import { startSubscriptionCheckout } from '@/lib/subscriptions';
import { magicEnabled, magicLineItems } from '@/lib/checkout';

export const runtime = 'nodejs';

const cleanEmail = (e) => String(e || '').trim().toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/**
 * POST /api/razorpay/order
 * body: { items | product_id+qty, mode, interval_days, coupon?, email?, address? }
 *
 * One-time orders need no account. With Magic Checkout on (RAZORPAY_MAGIC_CHECKOUT=1) the body
 * carries only the lines: a pending order and a Razorpay order with line items are created and
 * Razorpay collects phone, address and coupon in its own window (see lib/checkout.js for what
 * happens after payment). Otherwise the body also carries the delivery address (and an email for
 * guests), validated here, and the coupon is applied server-side.
 * Subscriptions (autopay) still need a signed-in customer and go through lib/subscriptions.js.
 */
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let profile = null;
  if (user) {
    const { data: me } = await supabase.from('profiles').select('role, full_name, phone, address_line, city, pincode').eq('id', user.id).maybeSingle();
    if (me?.role === 'admin') return NextResponse.json({ error: 'This account cannot place orders.' }, { status: 403 });
    profile = me;
  }

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const built = await buildLines(supabase, body);
  if (built.error) return NextResponse.json({ error: built.error }, { status: 400 });
  const { lines, items, subscribe, intervalDays, subtotal, shipping } = built;
  const product = lines[0].product, qty = lines[0].qty;
  const admin = createAdminClient();
  const key_id = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
  const description = lines.length === 1
    ? `${product.name} (${product.pack_size} cans) × ${qty}`
    : `${lines.length} packs · ${lines.reduce((s, l) => s + l.qty, 0)} items`;
  const productNote = lines.map((l) => `${l.product.name} x${l.qty}`).join(', ').slice(0, 250);
  const qtyNote = String(lines.reduce((s, l) => s + l.qty, 0));
  const guestSetupError = (e) => ((e?.code === '23502' && /user_id/.test(e.message || '')) || (e?.code === 'PGRST204' && /'email'/.test(e.message || '')) ? 'Guest checkout is not set up yet (run supabase/guest-checkout.sql).' : null);

  if (subscribe && !user) return NextResponse.json({ error: 'Please sign in to start a subscription.' }, { status: 401 });

  /* ---------- Magic Checkout: lines only, Razorpay collects the rest ---------- */
  if (!subscribe && magicEnabled()) {
    await expireStalePendingOrders(admin);
    const amountPaise = Math.round(subtotal * 100);
    if (amountPaise < 100) return NextResponse.json({ error: 'Amount must be at least ₹1.' }, { status: 400 });
    const { data: order, error: dbErr } = await admin.from('orders').insert({
      user_id: user?.id || null, email: user?.email || null, status: 'pending', items,
      subtotal_inr: subtotal, shipping_inr: 0, total_inr: subtotal,
      shipping_address: profile?.address_line ? { name: profile.full_name, phone: profile.phone, line: profile.address_line, city: profile.city, pincode: profile.pincode } : null,
      notes: JSON.stringify({ magic: true }),
    }).select('id').single();
    if (dbErr) {
      console.error('order insert', dbErr.message);
      return NextResponse.json({ error: guestSetupError(dbErr) || 'Could not start the order.' }, { status: 500 });
    }
    let rzpOrder;
    try {
      rzpOrder = await razorpay().orders.create({
        amount: amountPaise, currency: 'INR', receipt: order.id, payment_capture: 1,
        line_items_total: amountPaise, line_items: magicLineItems(lines),
        notes: { order_id: order.id, user_id: user?.id || '', product: productNote, qty: qtyNote },
      });
    } catch (e) {
      await admin.from('orders').delete().eq('id', order.id);
      const msg = e?.error?.description || e?.message || '';
      console.error('magic order create', e?.statusCode, msg);
      return NextResponse.json({ error: e?.statusCode === 401 ? 'Payment gateway authentication failed.' : 'Payment gateway error. Please try again.' }, { status: 502 });
    }
    await admin.from('orders').update({ razorpay_order_id: rzpOrder.id }).eq('id', order.id);
    const prefill = user ? { name: profile?.full_name || user.user_metadata?.full_name || '', email: user.email || '', contact: profile?.phone ? `+91${profile.phone}` : '' } : {};
    return NextResponse.json({ magic: true, order_id: rzpOrder.id, amount: amountPaise, currency: 'INR', key_id, prefill, notes: { order_id: order.id }, description });
  }

  /* ---------- Standard checkout: address (and email for guests) typed on our page ---------- */
  // Optional discount code, validated server-side against the coupons table.
  let coupon = null;
  if (normalizeCode(body.coupon)) {
    const r = await validateCoupon(admin, { code: body.coupon, userId: user?.id || null, subtotal, mode: subscribe ? 'subscribe' : 'once' });
    if (!r.ok) return NextResponse.json({ error: r.error, field: 'coupon' }, { status: 400 });
    coupon = { code: r.code, discount: r.discount };
  }
  const discount = coupon?.discount || 0;
  const total = subtotal - discount + shipping;
  const amountPaise = Math.round(total * 100);
  if (amountPaise < 100) return NextResponse.json({ error: 'Amount must be at least ₹1.' }, { status: 400 });

  // Delivery address is required: validate, then persist to the profile so it's prefilled next time.
  const address = normalizeAddress(body.address || {});
  const errs = validateAddress(address);
  const firstBad = Object.keys(errs)[0];
  if (firstBad) return NextResponse.json({ error: errs[firstBad], field: firstBad }, { status: 400 });
  const email = user ? cleanEmail(user.email) : cleanEmail(body.email);
  if (!user && !validEmail(email)) return NextResponse.json({ error: 'Enter a valid email for your order confirmation.', field: 'email' }, { status: 400 });
  if (user) {
    const { error: profErr } = await supabase.from('profiles').update(address).eq('id', user.id);
    if (profErr) return NextResponse.json({ error: 'Could not save your delivery address.' }, { status: 500 });
  }

  const shippingAddress = { name: address.full_name, phone: address.phone, line: address.address_line, city: address.city, pincode: address.pincode };
  const prefill = { name: address.full_name, email, contact: `+91${address.phone}` };

  if (subscribe) {
    await expireStalePendingOrders(admin);
    const r = await startSubscriptionCheckout(admin, { user, product, qty, intervalDays, items, subtotal, shipping, coupon, address, shippingAddress });
    if (r.error) return NextResponse.json({ error: r.error }, { status: 502 });
    return NextResponse.json({ ...r, currency: 'INR', key_id, prefill, notes: { order_id: r.order_id }, discount });
  }

  const notes = null;
  const couponCols = coupon ? { coupon_code: coupon.code, discount_inr: discount } : {};

  // A retry after a closed popup or a declined payment reuses the pending order (and its
  // Razorpay order) instead of leaving a second pending row behind. Stale ones are cancelled first.
  await expireStalePendingOrders(admin);
  const prior = user ? await findReusablePendingOrder(admin, { userId: user.id, items, totalInr: total, intervalDays, couponCode: coupon?.code || null }) : null;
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
    const { data: order, error: dbErr } = await admin.from('orders').insert({
      user_id: user?.id || null, email,
      status: 'pending', items, subtotal_inr: subtotal, shipping_inr: shipping, total_inr: total,
      shipping_address: shippingAddress, notes, ...couponCols,
    }).select('id').single();
    if (dbErr) {
      console.error('order insert', dbErr.message);
      const msg = guestSetupError(dbErr) || (coupon && dbErr.code === '42703' ? 'Coupons are not set up yet.' : 'Could not start the order.');
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    let rzpOrder;
    try {
      rzpOrder = await razorpay().orders.create({
        amount: amountPaise, currency: 'INR', receipt: order.id, payment_capture: 1,
        notes: {
          order_id: order.id, user_id: user?.id || '', product: productNote, qty: qtyNote,
          coupon: coupon ? `${coupon.code} -${discount}` : '',
          ship_to: `${address.full_name}, ${address.address_line}, ${address.city} ${address.pincode}`, phone: address.phone,
        },
      });
    } catch (e) {
      // Don't leave a dangling pending order when the gateway refused to create one.
      await admin.from('orders').delete().eq('id', order.id);
      const authFail = e?.statusCode === 401;
      return NextResponse.json({ error: authFail ? 'Payment gateway authentication failed.' : 'Payment gateway error. Please try again.' }, { status: 502 });
    }

    const { error: linkErr } = await admin.from('orders').update({ razorpay_order_id: rzpOrder.id }).eq('id', order.id);
    if (linkErr) return NextResponse.json({ error: 'Could not start the order.' }, { status: 500 });
    orderId = order.id; rzpOrderId = rzpOrder.id;
  }

  return NextResponse.json({ order_id: rzpOrderId, amount: amountPaise, currency: 'INR', key_id, prefill, notes: { order_id: orderId }, discount, description });
}
