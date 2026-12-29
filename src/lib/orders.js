/**
 * Pending-order housekeeping.
 *
 * Every checkout attempt creates a pending row in `orders` before the Razorpay popup opens.
 * A closed popup or a declined payment leaves that row pending forever, so:
 *  - a retry with the same cart reuses the pending order (and its Razorpay order) instead of
 *    creating a second one, see findReusablePendingOrder();
 *  - pending orders older than PENDING_TTL_HOURS are cancelled, see expireStalePendingOrders().
 */

export const PENDING_TTL_HOURS = 24;

/** Stable signature of a cart so two attempts with the same packs/qty/mode match. */
export function cartSignature(items) {
  return JSON.stringify((items || [])
    .map((i) => ({ p: i.product_id, q: Number(i.qty) || 1, m: i.mode || 'once' }))
    .sort((a, b) => (a.p > b.p ? 1 : a.p < b.p ? -1 : 0)));
}

/** Order notes are JSON: { subscribe, interval_days, price_inr, qty, payment_failed }. Legacy rows may hold plain text. */
export function parseNotes(notes) {
  if (!notes) return {};
  try { const v = JSON.parse(notes); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}

/**
 * Cancel pending orders older than the TTL. Runs with the service-role client (RLS only lets
 * admins update orders). Cheap, so it is called on checkout and whenever orders are listed.
 */
export async function expireStalePendingOrders(db) {
  const cutoff = new Date(Date.now() - PENDING_TTL_HOURS * 3600 * 1000).toISOString();
  const { error } = await db.from('orders').update({ status: 'cancelled' }).eq('status', 'pending').lt('created_at', cutoff);
  if (error) console.error('expireStalePendingOrders', error.message);
  // Subscriptions that never got their first payment are closed the same way (their Razorpay side expires too).
  const { error: subErr } = await db.from('subscriptions').update({ status: 'expired', razorpay_status: 'expired' }).eq('status', 'created').lt('created_at', cutoff);
  if (subErr && subErr.code !== '42703' && subErr.code !== '23514') console.error('expireStaleSubscriptions', subErr.message);
}

/**
 * The user's most recent pending order with the same cart, total and subscription interval,
 * created within the TTL and already linked to a Razorpay order. Null when there is none.
 * If the orders table has no coupon_code column yet the select fails and nothing is reused.
 */
export async function findReusablePendingOrder(db, { userId, items, totalInr, intervalDays, couponCode = null }) {
  const since = new Date(Date.now() - PENDING_TTL_HOURS * 3600 * 1000).toISOString();
  const { data: rows } = await db.from('orders')
    .select('id, razorpay_order_id, items, total_inr, notes, coupon_code')
    .eq('user_id', userId).eq('status', 'pending').not('razorpay_order_id', 'is', null)
    .gte('created_at', since).order('created_at', { ascending: false }).limit(10);
  const sig = cartSignature(items);
  for (const r of rows || []) {
    if (Number(r.total_inr) !== Number(totalInr)) continue;
    if ((r.coupon_code || null) !== (couponCode || null)) continue;
    if (cartSignature(r.items) !== sig) continue;
    const n = parseNotes(r.notes);
    const wantSub = items.some((i) => i.mode === 'subscribe');
    if (Boolean(n.subscribe) !== wantSub) continue;
    if (wantSub && Number(n.interval_days) !== Number(intervalDays)) continue;
    return r;
  }
  return null;
}
