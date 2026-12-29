import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { validateCoupon } from '@/lib/coupons';

export const runtime = 'nodejs';

/**
 * Magic Checkout "Apply promotion" endpoint (Dashboard → Magic Checkout → Coupon Settings → URL for
 * apply promotions). Razorpay sends { order_id (our order's id, the receipt), code, email?, contact? }
 * and expects the discount in paise; it then reduces the amount it charges. The same coupons table
 * and rules as the on-site checkout apply, so a code is worth exactly the same either way.
 */
async function handle(request) {
  let body = {};
  try { body = await request.json(); } catch { body = {}; }
  const db = createAdminClient();
  const { data: order } = body?.order_id ? await db.from('orders').select('id, user_id, subtotal_inr, email').eq('id', String(body.order_id)).maybeSingle() : { data: null };
  if (!order) return NextResponse.json({ failure_code: 'INVALID_PROMOTION', failure_reason: 'Order not found.' });

  // Per-customer limits: the signed-in account, else the account that owns the email Razorpay collected.
  let userId = order.user_id || null;
  const email = String(body.email || order.email || '').trim().toLowerCase();
  if (!userId && email) {
    const { data: p } = await db.from('profiles').select('id').ilike('email', email).maybeSingle();
    userId = p?.id || null;
  }
  const r = await validateCoupon(db, { code: body.code, userId, subtotal: Number(order.subtotal_inr), mode: 'once' });
  if (!r.ok) return NextResponse.json({ failure_code: /already used/i.test(r.error) ? 'REQUIREMENT_NOT_MET' : /no discount|least|above/i.test(r.error) ? 'REQUIREMENT_NOT_MET' : 'INVALID_PROMOTION', failure_reason: r.error });
  return NextResponse.json({ promotion: { reference_id: r.code, code: r.code, type: 'coupon', value: Math.round(r.discount * 100), value_type: 'fixed_amount', description: `${r.label} with ${r.code}` } });
}

export const POST = handle;
export const GET = handle;
