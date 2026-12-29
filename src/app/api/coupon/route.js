import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { buildLines } from '@/lib/checkoutLines';
import { validateCoupon } from '@/lib/coupons';

export const runtime = 'nodejs';

/**
 * POST /api/coupon — preview a discount code for the current cart before paying.
 * body: same lines as /api/razorpay/order plus { coupon }. Returns { code, discount, label }.
 */
export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please sign in to use a code.' }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const built = await buildLines(supabase, body);
  if (built.error) return NextResponse.json({ error: built.error }, { status: 400 });
  const r = await validateCoupon(createAdminClient(), { code: body.coupon, userId: user.id, subtotal: built.subtotal, mode: built.subscribe ? 'subscribe' : 'once' });
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
  return NextResponse.json({ code: r.code, discount: r.discount, label: r.label });
}
