import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyWebhookSignature } from '@/lib/razorpay/server';
import { parseNotes } from '@/lib/orders';
import { finalizePaidOrder } from '@/lib/checkout';
import { handleSubscriptionEvent } from '@/lib/subscriptions';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/webhook — backup for payments that completed but never hit /verify
 * (closed tab, network drop), and the only path for recurring subscription charges.
 * Configure in Razorpay Dashboard → Settings → Webhooks with events payment.captured,
 * payment.failed, payment.pending (COD), order.paid and every subscription.* event, secret = RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(request) {
  const raw = await request.text();
  const sig = request.headers.get('x-razorpay-signature');
  if (!verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: 'Bad signature' }, { status: 400 });

  let event;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Bad payload' }, { status: 400 }); }
  const db = createAdminClient();
  if (String(event?.event || '').startsWith('subscription.')) {
    // Autopay: authenticated (first upfront payment), charged (each cycle), paused, halted, cancelled…
    await handleSubscriptionEvent(db, event);
    return NextResponse.json({ ok: true });
  }

  // Magic Checkout sends order.paid (with the order entity); a captured payment carries its order id.
  if (event.event === 'order.paid' || event.event === 'order.placed') {
    const o = event?.payload?.order?.entity, p = event?.payload?.payment?.entity;
    if (o?.id) await finalizePaidOrder(db, { rzpOrderId: o.id, paymentId: p?.id || null, trusted: true });
    return NextResponse.json({ ok: true });
  }

  const payment = event?.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });

  if (event.event === 'payment.captured') {
    // Also revives an order that was auto-cancelled as stale but paid afterwards (tab left open overnight).
    // This webhook may get there before /verify (closed tab): the one-time work happens in finalizePaidOrder.
    await finalizePaidOrder(db, { rzpOrderId: payment.order_id, paymentId: payment.id, trusted: true });
  } else if (event.event === 'payment.pending' && payment.method === 'cod') {
    // Cash on delivery placed in Magic Checkout (Razorpay has no order.placed webhook event).
    await finalizePaidOrder(db, { rzpOrderId: payment.order_id, paymentId: payment.id, trusted: true });
  } else if (event.event === 'payment.failed') {
    // Record the last failure inside the notes JSON so a retry on the same order keeps its subscription details.
    const { data: o } = await db.from('orders').select('id, notes').eq('razorpay_order_id', payment.order_id).eq('status', 'pending').maybeSingle();
    if (o) await db.from('orders').update({ notes: JSON.stringify({ ...parseNotes(o.notes), payment_failed: payment.error_code || 'unknown', failed_at: new Date().toISOString() }) }).eq('id', o.id);
  }
  return NextResponse.json({ ok: true });
}
