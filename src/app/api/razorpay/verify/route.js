import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyPaymentSignature } from '@/lib/razorpay/server';
import { shipOrder } from '@/lib/ithink';
import { parseNotes } from '@/lib/orders';
import { redeemCoupon } from '@/lib/coupons';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/verify
 * body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 */
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: 'Missing payment fields.' }, { status: 400 });
  }

  if (!verifyPaymentSignature({ order_id: razorpay_order_id, payment_id: razorpay_payment_id, signature: razorpay_signature })) {
    return NextResponse.json({ error: 'Payment verification failed.' }, { status: 400 });
  }

  const db = createAdminClient();
  const { data: order } = await db.from('orders').select('id, user_id, status, items, notes, payment_ref, coupon_code').eq('razorpay_order_id', razorpay_order_id).single();
  if (!order || order.user_id !== user.id) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

  // Pending, or auto-cancelled as stale but never paid (tab left open past the TTL): mark it paid now.
  // The update is conditional on payment_ref being unset, so whichever of /verify and the webhook
  // lands first does the one-time work (subscription row, coupon redemption).
  const { data: marked } = await db.from('orders').update({ status: 'paid', payment_ref: razorpay_payment_id })
    .eq('id', order.id).in('status', ['pending', 'cancelled']).is('payment_ref', null).select('id');
  if (marked?.length) {
    await redeemCoupon(db, order.coupon_code);
    const sub = parseNotes(order.notes);
    if (sub.subscribe) {
      const item = order.items?.[0];
      const interval = Number(sub.interval_days) || 30;
      const next = new Date(); next.setDate(next.getDate() + interval);
      await db.from('subscriptions').insert({
        user_id: user.id, product_id: item?.product_id || null, status: 'active',
        interval_days: interval, next_delivery: next.toISOString().slice(0, 10),
        price_inr: sub.price_inr ?? null, qty: sub.qty || 1,
      });
    }
  }

  // Book the courier straight away so the customer gets a tracking link on their dashboard.
  // Failures are recorded on the order (shipment_error) and can be retried from /admin/orders.
  const shipment = await shipOrder(db, order.id);

  return NextResponse.json({ success: true, order_id: order.id, tracking_url: shipment.ok ? shipment.tracking_url : null });
}
