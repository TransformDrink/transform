import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyPaymentSignature, verifySubscriptionSignature } from '@/lib/razorpay/server';
import { shipOrder } from '@/lib/ithink';
import { redeemCoupon } from '@/lib/coupons';
import { recordSubscriptionPayment } from '@/lib/subscriptions';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/verify
 * body: { razorpay_order_id | razorpay_subscription_id, razorpay_payment_id, razorpay_signature }
 */
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const { razorpay_order_id, razorpay_subscription_id, razorpay_payment_id, razorpay_signature } = body || {};
  if ((!razorpay_order_id && !razorpay_subscription_id) || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: 'Missing payment fields.' }, { status: 400 });
  }

  if (razorpay_subscription_id) {
    // Subscription checkout: the upfront first-delivery payment on a Razorpay Subscription.
    if (!verifySubscriptionSignature({ subscription_id: razorpay_subscription_id, payment_id: razorpay_payment_id, signature: razorpay_signature })) {
      return NextResponse.json({ error: 'Payment verification failed.' }, { status: 400 });
    }
    const db = createAdminClient();
    const { data: sub } = await db.from('subscriptions').select('id, user_id').eq('razorpay_subscription_id', razorpay_subscription_id).maybeSingle();
    if (!sub || sub.user_id !== user.id) return NextResponse.json({ error: 'Subscription not found.' }, { status: 404 });
    const orderId = await recordSubscriptionPayment(db, { rzpSubscriptionId: razorpay_subscription_id, paymentId: razorpay_payment_id });
    const { data: o } = orderId ? await db.from('orders').select('tracking_url').eq('id', orderId).maybeSingle() : { data: null };
    return NextResponse.json({ success: true, order_id: orderId, subscription_id: sub.id, tracking_url: o?.tracking_url || null });
  }

  if (!verifyPaymentSignature({ order_id: razorpay_order_id, payment_id: razorpay_payment_id, signature: razorpay_signature })) {
    return NextResponse.json({ error: 'Payment verification failed.' }, { status: 400 });
  }

  const db = createAdminClient();
  const { data: order } = await db.from('orders').select('id, user_id, status, items, notes, payment_ref, coupon_code').eq('razorpay_order_id', razorpay_order_id).single();
  if (!order || order.user_id !== user.id) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });

  // Pending, or auto-cancelled as stale but never paid (tab left open past the TTL): mark it paid now.
  // The update is conditional on payment_ref being unset, so whichever of /verify and the webhook
  // lands first does the one-time work (coupon redemption).
  const { data: marked } = await db.from('orders').update({ status: 'paid', payment_ref: razorpay_payment_id })
    .eq('id', order.id).in('status', ['pending', 'cancelled']).is('payment_ref', null).select('id');
  if (marked?.length) await redeemCoupon(db, order.coupon_code);

  // Book the courier straight away so the customer gets a tracking link on their dashboard.
  // Failures are recorded on the order (shipment_error) and can be retried from /admin/orders.
  const shipment = await shipOrder(db, order.id);

  return NextResponse.json({ success: true, order_id: order.id, tracking_url: shipment.ok ? shipment.tracking_url : null });
}
