import { inr } from '@/lib/format';

/** Codes are upper-case letters, digits, - and _ (max 24). */
export const normalizeCode = (c) => String(c || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);

/** Whole-rupee discount a coupon gives on a subtotal, never more than the subtotal. */
export function computeDiscount(coupon, subtotal) {
  let d = coupon.kind === 'percent' ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
  if (coupon.kind === 'percent' && coupon.max_discount_inr != null) d = Math.min(d, Number(coupon.max_discount_inr));
  return Math.max(0, Math.min(Math.round(d), Math.floor(subtotal)));
}

export const couponLabel = (c) => (c.kind === 'percent' ? `${Number(c.value)}% off` : `${inr(c.value)} off`);

/**
 * Check a code against the coupons table (service-role client) for this customer and cart.
 * Returns { ok: true, code, discount, label, coupon } or { ok: false, error }.
 */
export async function validateCoupon(db, { code, userId, subtotal, mode = 'once' }) {
  const c = normalizeCode(code);
  if (!c) return { ok: false, error: 'Enter a coupon code.' };
  const { data: coupon, error } = await db.from('coupons').select('*').eq('code', c).maybeSingle();
  if (error) return { ok: false, error: error.code === '42P01' ? 'Coupons are not set up yet.' : 'Could not check that code right now.' };
  if (!coupon || !coupon.active) return { ok: false, error: 'That code is not valid.' };
  const now = Date.now();
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) return { ok: false, error: 'That code is not active yet.' };
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) return { ok: false, error: 'That code has expired.' };
  if (coupon.applies_to !== 'all' && coupon.applies_to !== mode) {
    return { ok: false, error: coupon.applies_to === 'subscribe' ? 'That code works on subscriptions only.' : 'That code works on one-time orders only.' };
  }
  if (Number(coupon.min_order_inr) > subtotal) return { ok: false, error: `This code needs an order of at least ${inr(coupon.min_order_inr)}.` };
  if (coupon.max_uses != null && coupon.used_count >= coupon.max_uses) return { ok: false, error: 'That code has been fully redeemed.' };
  if (coupon.per_user_limit != null && userId) {
    const { count } = await db.from('orders').select('*', { count: 'exact', head: true })
      .eq('user_id', userId).eq('coupon_code', c).in('status', ['placed', 'paid', 'packed', 'shipped', 'delivered']);
    if ((count || 0) >= coupon.per_user_limit) return { ok: false, error: 'You have already used this code.' };
  }
  const discount = computeDiscount(coupon, subtotal);
  if (discount <= 0) return { ok: false, error: 'That code gives no discount on this order.' };
  return { ok: true, code: c, discount, label: couponLabel(coupon), coupon };
}

/** Count one redemption once an order with this code is paid. Never throws. */
export async function redeemCoupon(db, code) {
  if (!code) return;
  try {
    const { error } = await db.rpc('coupon_redeem', { p_code: code });
    if (error) {
      const { data } = await db.from('coupons').select('used_count').eq('code', code).maybeSingle();
      if (data) await db.from('coupons').update({ used_count: (data.used_count || 0) + 1 }).eq('code', code);
    }
  } catch (e) {
    console.error('redeemCoupon', e?.message || e);
  }
}
