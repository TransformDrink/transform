import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyPaymentSignature, verifySubscriptionSignature } from '@/lib/razorpay/server';
import { recordSubscriptionPayment } from '@/lib/subscriptions';
import { finalizePaidOrder } from '@/lib/checkout';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/verify
 * body: { razorpay_order_id | razorpay_subscription_id, razorpay_payment_id, razorpay_signature }
 * The signature (HMAC with our key secret) is the proof the payment is real, so one-time orders need
 * no session: guests land here too. Subscriptions are always tied to a signed-in customer.
 */
export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const { razorpay_order_id, razorpay_subscription_id, razorpay_payment_id, razorpay_signature } = body || {};
  if (!razorpay_order_id && !razorpay_subscription_id) return NextResponse.json({ error: 'Missing payment fields.' }, { status: 400 });
  const db = createAdminClient();

  if (razorpay_subscription_id) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
    // Subscription checkout: the upfront first-delivery payment on a Razorpay Subscription.
    if (!verifySubscriptionSignature({ subscription_id: razorpay_subscription_id, payment_id: razorpay_payment_id, signature: razorpay_signature })) {
      return NextResponse.json({ error: 'Payment verification failed.' }, { status: 400 });
    }
    const { data: sub } = await db.from('subscriptions').select('id, user_id').eq('razorpay_subscription_id', razorpay_subscription_id).maybeSingle();
    if (!sub || sub.user_id !== user.id) return NextResponse.json({ error: 'Subscription not found.' }, { status: 404 });
    const orderId = await recordSubscriptionPayment(db, { rzpSubscriptionId: razorpay_subscription_id, paymentId: razorpay_payment_id });
    const { data: o } = orderId ? await db.from('orders').select('tracking_url').eq('id', orderId).maybeSingle() : { data: null };
    return NextResponse.json({ success: true, order_id: orderId, subscription_id: sub.id, tracking_url: o?.tracking_url || null });
  }

  // A valid signature proves a prepaid payment. Magic Checkout (incl. cash on delivery) may hand back
  // only the order id; finalizePaidOrder then checks the order's status with Razorpay itself.
  const signed = Boolean(razorpay_payment_id && razorpay_signature)
    && verifyPaymentSignature({ order_id: razorpay_order_id, payment_id: razorpay_payment_id, signature: razorpay_signature });
  const r = await finalizePaidOrder(db, { rzpOrderId: razorpay_order_id, paymentId: razorpay_payment_id || null, trusted: signed });
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.error === 'Order not found.' ? 404 : 400 });
  return NextResponse.json({ success: true, order_id: r.orderId, status: r.status, tracking_url: r.tracking_url, token: r.token });
}
