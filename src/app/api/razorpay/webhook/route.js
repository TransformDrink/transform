import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyWebhookSignature } from '@/lib/razorpay/server';
import { shipOrder } from '@/lib/ithink';
import { parseNotes } from '@/lib/orders';
import { redeemCoupon } from '@/lib/coupons';

export const runtime = 'nodejs';

/**
 * POST /api/razorpay/webhook — backup for payments that completed but never hit /verify
 * (closed tab, network drop). Configure in Razorpay Dashboard → Settings → Webhooks with
 * events payment.captured and payment.failed, secret = RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(request) {
  const raw = await request.text();
  const sig = request.headers.get('x-razorpay-signature');
  if (!verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: 'Bad signature' }, { status: 400 });

  let event;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Bad payload' }, { status: 400 }); }
  const payment = event?.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });

  const db = createAdminClient();
  if (event.event === 'payment.captured') {
    // Also revives an order that was auto-cancelled as stale but paid afterwards (tab left open overnight).
    const { data: marked } = await db.from('orders').update({ status: 'paid', payment_ref: payment.id })
      .eq('razorpay_order_id', payment.order_id).in('status', ['pending', 'cancelled']).is('payment_ref', null)
      .select('id, user_id, items, notes, coupon_code');
    const first = marked?.[0];
    if (first) {
      // This webhook got there before /verify (closed tab): do the one-time work here.
      await redeemCoupon(db, first.coupon_code);
      const sub = parseNotes(first.notes);
      if (sub.subscribe) {
        const item = first.items?.[0];
        const interval = Number(sub.interval_days) || 30;
        const next = new Date(); next.setDate(next.getDate() + interval);
        await db.from('subscriptions').insert({
          user_id: first.user_id, product_id: item?.product_id || null, status: 'active',
          interval_days: interval, next_delivery: next.toISOString().slice(0, 10),
          price_inr: sub.price_inr ?? null, qty: sub.qty || 1,
        });
      }
    }
    const { data: o } = await db.from('orders').select('id, awb').eq('razorpay_order_id', payment.order_id).maybeSingle();
    if (o && !o.awb) await shipOrder(db, o.id);
  } else if (event.event === 'payment.failed') {
    // Record the last failure inside the notes JSON so a retry on the same order keeps its subscription details.
    const { data: o } = await db.from('orders').select('id, notes').eq('razorpay_order_id', payment.order_id).eq('status', 'pending').maybeSingle();
    if (o) await db.from('orders').update({ notes: JSON.stringify({ ...parseNotes(o.notes), payment_failed: payment.error_code || 'unknown', failed_at: new Date().toISOString() }) }).eq('id', o.id);
  }
  return NextResponse.json({ ok: true });
}
