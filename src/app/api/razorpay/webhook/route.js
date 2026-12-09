import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyWebhookSignature } from '@/lib/razorpay/server';
import { shipOrder } from '@/lib/ithink';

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
    await db.from('orders').update({ status: 'paid', payment_ref: payment.id }).eq('razorpay_order_id', payment.order_id).eq('status', 'pending');
    const { data: o } = await db.from('orders').select('id, awb').eq('razorpay_order_id', payment.order_id).maybeSingle();
    if (o && !o.awb) await shipOrder(db, o.id);
  } else if (event.event === 'payment.failed') {
    await db.from('orders').update({ notes: `payment_failed:${payment.error_code || ''}` }).eq('razorpay_order_id', payment.order_id).eq('status', 'pending');
  }
  return NextResponse.json({ ok: true });
}
