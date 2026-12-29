import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { couponLabel } from '@/lib/coupons';
import { inr } from '@/lib/format';
import { readMagicBody } from '@/lib/magicRequest';

export const runtime = 'nodejs';

/**
 * Magic Checkout "Get promotions" endpoint (Dashboard → Magic Checkout → Coupon Settings → URL for
 * get promotions). Lists the codes the customer can pick in Razorpay's window: active one-time
 * coupons that have not hit their cap. Codes kept for a specific audience can stay out of this
 * list by being created with a note starting "private" in HQ; they still work when typed.
 * Razorpay waits only briefly for this answer, so the list is served from the data cache
 * (refreshed whenever a coupon is saved in HQ, and at least every 5 minutes).
 */
const listPromotions = unstable_cache(async () => {
  const db = createAdminClient();
  const now = new Date().toISOString();
  const { data } = await db.from('coupons').select('code, kind, value, min_order_inr, max_discount_inr, max_uses, used_count, note, starts_at, expires_at')
    .eq('active', true).in('applies_to', ['all', 'once']).order('created_at');
  return (data || [])
    .filter((c) => !(c.max_uses != null && (c.used_count || 0) >= c.max_uses))
    .filter((c) => !(c.starts_at && c.starts_at > now) && !(c.expires_at && c.expires_at < now))
    .filter((c) => !/^\s*private/i.test(c.note || ''))
    .map((c) => ({
      code: c.code,
      summary: `${couponLabel(c)} on your order`,
      description: [couponLabel(c), c.max_discount_inr != null ? `up to ${inr(c.max_discount_inr)}` : '', Number(c.min_order_inr) > 0 ? `on orders above ${inr(c.min_order_inr)}` : ''].filter(Boolean).join(' '),
    }));
}, ['magic-promotions'], { tags: ['coupons'], revalidate: 300 });

/**
 * Suggesting codes is behind MAGIC_SUGGEST_COUPONS=1: with a non-empty list Razorpay's window has shown
 * "Coupons are unavailable" on this account, while an empty list (as on Rayve) leaves the customer a box
 * to type the code, which ./apply checks.
 */
async function handle(request) {
  const body = await readMagicBody(request);
  const suggest = process.env.MAGIC_SUGGEST_COUPONS === '1';
  console.log('[magic promotions]', request.method, JSON.stringify({ keys: Object.keys(body), order_id: body.order_id, suggest }));
  const promotions = suggest ? await listPromotions() : [];
  return NextResponse.json({ promotions });
}

export const POST = handle;
export const GET = handle;
