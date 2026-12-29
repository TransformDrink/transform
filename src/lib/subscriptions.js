import { razorpay } from '@/lib/razorpay/server';
import { shipOrder } from '@/lib/ithink';
import { redeemCoupon } from '@/lib/coupons';
import { INTERVAL_LABEL } from '@/lib/pricing';

/**
 * Subscriptions run on Razorpay Subscriptions (UPI Autopay / card mandates).
 *
 * Checkout: we create a Plan (cached per pack + interval + amount) and a Subscription whose
 * first cycle starts one interval from now. The first delivery is collected right away as the
 * subscription's upfront "addon" (so a coupon can discount it); Razorpay then auto-debits the plan
 * amount every cycle. Every charge reaches /api/razorpay/webhook, which turns it into a paid
 * order and books the courier. Customers pause / resume / cancel from their dashboard; the same
 * calls go to Razorpay so no further debits happen.
 */

const YEARS = 3; // how long a mandate runs before it completes on its own

export const SUB_STATUS_LABEL = {
  created: 'Awaiting payment', active: 'Active', paused: 'Paused', halted: 'Payment failed',
  cancelled: 'Cancelled', completed: 'Completed', expired: 'Expired',
};

/** Razorpay plan period for a delivery interval in days. */
export function planPeriod(days) {
  if (days === 30) return { period: 'monthly', interval: 1 };
  if (days % 7 === 0 && days <= 28) return { period: 'weekly', interval: days / 7 };
  return { period: 'daily', interval: Math.max(7, days) };
}

export function intervalLabel(days) { return INTERVAL_LABEL[days] || `Every ${days} days`; }

const unix = (d) => Math.floor(d.getTime() / 1000);
const dateOnly = (unixSeconds) => unixSeconds ? new Date(unixSeconds * 1000).toISOString().slice(0, 10) : null;

/** Map Razorpay's subscription status onto ours. */
export function mapStatus(rzpStatus) {
  switch (rzpStatus) {
    case 'created': return 'created';
    case 'authenticated': case 'active': case 'pending': return 'active'; // pending = a retry is in progress
    case 'halted': return 'halted';
    case 'paused': return 'paused';
    case 'cancelled': return 'cancelled';
    case 'completed': return 'completed';
    case 'expired': return 'expired';
    default: return null;
  }
}

/** Find or create the Razorpay plan for this pack / interval / per-delivery amount. */
export async function getOrCreatePlan(db, { product, qty, intervalDays, amountPaise }) {
  const { data: cached } = await db.from('razorpay_plans').select('plan_id')
    .eq('product_id', product.id).eq('interval_days', intervalDays).eq('amount_paise', amountPaise).maybeSingle();
  if (cached?.plan_id) return cached.plan_id;
  const { period, interval } = planPeriod(intervalDays);
  const plan = await razorpay().plans.create({
    period, interval,
    item: {
      name: `${product.name} · ${product.pack_size} cans${qty > 1 ? ` × ${qty}` : ''} · ${intervalLabel(intervalDays).toLowerCase()}`.slice(0, 120),
      amount: amountPaise, currency: 'INR',
      description: 'Transform subscription: one delivery per cycle, delivery charge included.',
    },
    notes: { product_id: product.id, interval_days: String(intervalDays), qty: String(qty) },
  });
  await db.from('razorpay_plans').insert({ product_id: product.id, interval_days: intervalDays, amount_paise: amountPaise, plan_id: plan.id });
  return plan.id;
}

/**
 * Create the Razorpay subscription plus our pending rows for a subscribe checkout.
 * Returns what the client needs to open Razorpay Checkout.
 */
export async function startSubscriptionCheckout(db, { user, product, qty, intervalDays, items, subtotal, shipping, coupon, address, shippingAddress }) {
  const discount = coupon?.discount || 0;
  const perDeliveryPaise = Math.round((subtotal + shipping) * 100);
  const firstPaise = Math.round((subtotal - discount + shipping) * 100);
  if (firstPaise < 100) return { error: 'The first delivery must come to at least ₹1.' };

  const planId = await getOrCreatePlan(db, { product, qty, intervalDays, amountPaise: perDeliveryPaise });

  const now = new Date();
  const start = new Date(now); start.setDate(start.getDate() + intervalDays);
  const expire = new Date(now.getTime() + 24 * 3600 * 1000);
  const cycles = Math.ceil((365 * YEARS) / intervalDays);

  // Our rows first (pending), so the Razorpay notes can carry our ids.
  const { data: sub, error: subErr } = await db.from('subscriptions').insert({
    user_id: user.id, product_id: product.id, status: 'created', razorpay_status: 'created',
    interval_days: intervalDays, next_delivery: start.toISOString().slice(0, 10),
    price_inr: subtotal / qty, qty, items, shipping_address: shippingAddress, shipping_inr: shipping,
    coupon_code: coupon?.code || null, discount_inr: discount, plan_id: planId,
  }).select('id').single();
  if (subErr) return { error: subErr.code === '42703' ? 'Subscriptions are not set up yet (run supabase/subscriptions.sql).' : 'Could not start the subscription.' };

  const notes = JSON.stringify({ subscribe: true, interval_days: intervalDays, price_inr: subtotal / qty, qty, cycle: 1 });
  const { data: order, error: ordErr } = await db.from('orders').insert({
    user_id: user.id, status: 'pending', items, subtotal_inr: subtotal, shipping_inr: shipping, total_inr: subtotal - discount + shipping,
    shipping_address: shippingAddress, notes, subscription_id: sub.id,
    ...(coupon ? { coupon_code: coupon.code, discount_inr: discount } : {}),
  }).select('id').single();
  if (ordErr) { await db.from('subscriptions').delete().eq('id', sub.id); return { error: 'Could not start the order.' }; }

  let rzp;
  try {
    rzp = await razorpay().subscriptions.create({
      plan_id: planId, total_count: cycles, quantity: 1, customer_notify: 1,
      start_at: unix(start), expire_by: unix(expire),
      addons: [{ item: { name: `First delivery · ${product.name} (${product.pack_size} cans)${qty > 1 ? ` × ${qty}` : ''}`.slice(0, 120), amount: firstPaise, currency: 'INR' } }],
      notes: {
        subscription_id: sub.id, order_id: order.id, user_id: user.id,
        product: `${product.name} x${qty}`, interval_days: String(intervalDays),
        coupon: coupon ? `${coupon.code} -${discount}` : '',
        ship_to: `${address.full_name}, ${address.address_line}, ${address.city} ${address.pincode}`.slice(0, 250), phone: address.phone,
      },
    });
  } catch (e) {
    await db.from('orders').delete().eq('id', order.id);
    await db.from('subscriptions').delete().eq('id', sub.id);
    const desc = e?.error?.description || '';
    console.error('razorpay subscription create', e?.statusCode, desc);
    if (e?.statusCode === 401) return { error: 'Payment gateway authentication failed.' };
    if (/subscription/i.test(desc) && /not (enabled|activated|available)/i.test(desc)) return { error: 'Subscriptions are not enabled on the payment account yet.' };
    return { error: 'Payment gateway error. Please try again.' };
  }

  await Promise.all([
    db.from('subscriptions').update({ razorpay_subscription_id: rzp.id, short_url: rzp.short_url || null }).eq('id', sub.id),
    db.from('orders').update({ razorpay_subscription_id: rzp.id }).eq('id', order.id),
  ]);

  return {
    subscription_id: rzp.id, order_id: order.id,
    amount: firstPaise, per_delivery: perDeliveryPaise, next_charge: start.toISOString().slice(0, 10),
    description: `${product.name} (${product.pack_size} cans)${qty > 1 ? ` × ${qty}` : ''} · ${intervalLabel(intervalDays).toLowerCase()} · first delivery`,
  };
}

/**
 * A payment landed on a subscription (first upfront payment or a recurring charge).
 * Idempotent on payment id. Marks the first pending order paid, or creates a paid order for a
 * later cycle, syncs the subscription row from the Razorpay entity, then books the courier.
 * Returns the order id it settled (or null).
 */
export async function recordSubscriptionPayment(db, { rzpSubscriptionId, paymentId, amountPaise, entity }) {
  const { data: sub } = await db.from('subscriptions').select('*').eq('razorpay_subscription_id', rzpSubscriptionId).maybeSingle();
  if (!sub) return null;

  const { data: dup } = await db.from('orders').select('id').eq('payment_ref', paymentId).maybeSingle();
  let orderId = dup?.id || null;

  if (!orderId) {
    // First payment: the pending order from checkout (may have been auto-cancelled as stale).
    const { data: marked } = await db.from('orders').update({ status: 'paid', payment_ref: paymentId })
      .eq('subscription_id', sub.id).in('status', ['pending', 'cancelled']).is('payment_ref', null).is('razorpay_order_id', null)
      .select('id, coupon_code');
    if (marked?.length) {
      orderId = marked[0].id;
      await redeemCoupon(db, marked[0].coupon_code);
    } else {
      // A recurring charge: new delivery for this cycle at the plan amount.
      const cycle = (sub.paid_count || 0) + 1;
      const total = amountPaise != null ? amountPaise / 100 : Number(sub.price_inr) * (sub.qty || 1) + Number(sub.shipping_inr || 0);
      const { data: created } = await db.from('orders').insert({
        user_id: sub.user_id, status: 'paid', items: sub.items || [],
        subtotal_inr: total - Number(sub.shipping_inr || 0), shipping_inr: sub.shipping_inr || 0, total_inr: total,
        shipping_address: sub.shipping_address, payment_ref: paymentId,
        notes: JSON.stringify({ subscribe: true, interval_days: sub.interval_days, price_inr: sub.price_inr, qty: sub.qty, cycle }),
        subscription_id: sub.id, razorpay_subscription_id: rzpSubscriptionId,
      }).select('id').single();
      orderId = created?.id || null;
    }
  }

  const patch = { last_payment_at: new Date().toISOString() };
  if (entity) {
    const mapped = mapStatus(entity.status);
    if (mapped) patch.status = mapped;
    patch.razorpay_status = entity.status;
    patch.paid_count = entity.paid_count ?? sub.paid_count;
    if (entity.charge_at) patch.next_delivery = dateOnly(entity.charge_at);
  } else if (sub.status === 'created') {
    patch.status = 'active'; patch.razorpay_status = 'authenticated'; patch.paid_count = Math.max(1, sub.paid_count || 0);
  }
  await db.from('subscriptions').update(patch).eq('id', sub.id);

  if (orderId) {
    const { data: o } = await db.from('orders').select('awb').eq('id', orderId).maybeSingle();
    if (o && !o.awb) await shipOrder(db, orderId);
  }
  return orderId;
}

/** Sync our row from a Razorpay subscription entity (webhook or a fetch). */
export async function syncSubscriptionEntity(db, entity) {
  if (!entity?.id) return;
  const patch = { razorpay_status: entity.status };
  const mapped = mapStatus(entity.status);
  if (mapped) patch.status = mapped;
  if (entity.paid_count != null) patch.paid_count = entity.paid_count;
  patch.next_delivery = ['cancelled', 'completed', 'expired'].includes(entity.status) ? null : dateOnly(entity.charge_at) || undefined;
  if (patch.next_delivery === undefined) delete patch.next_delivery;
  if (entity.short_url) patch.short_url = entity.short_url;
  await db.from('subscriptions').update(patch).eq('razorpay_subscription_id', entity.id);
}

/** Handle one Razorpay `subscription.*` webhook event. */
export async function handleSubscriptionEvent(db, event) {
  const entity = event?.payload?.subscription?.entity;
  const payment = event?.payload?.payment?.entity;
  if (!entity?.id) return;
  if (payment?.id && (payment.status === 'captured' || payment.captured === true)) {
    await recordSubscriptionPayment(db, { rzpSubscriptionId: entity.id, paymentId: payment.id, amountPaise: payment.amount, entity });
  } else {
    await syncSubscriptionEntity(db, entity);
  }
}

/** Customer / admin controls. Each call goes to Razorpay first, then mirrors the result. */
export async function pauseSubscription(db, sub) {
  const r = await razorpay().subscriptions.pause(sub.razorpay_subscription_id, { pause_at: 'now' });
  await syncSubscriptionEntity(db, r);
}
export async function resumeSubscription(db, sub) {
  const r = await razorpay().subscriptions.resume(sub.razorpay_subscription_id, { resume_at: 'now' });
  await syncSubscriptionEntity(db, r);
}
export async function cancelSubscription(db, sub) {
  if (sub.razorpay_subscription_id && !['cancelled', 'completed', 'expired'].includes(sub.status)) {
    try {
      const r = await razorpay().subscriptions.cancel(sub.razorpay_subscription_id, { cancel_at_cycle_end: 0 });
      await syncSubscriptionEntity(db, r);
      return;
    } catch (e) {
      // Nothing to cancel on Razorpay's side (never authorised, already ended): fall through and close our row.
      if (!/cancell|not cancellable|no billing cycle/i.test(e?.error?.description || '')) throw e;
    }
  }
  await db.from('subscriptions').update({ status: 'cancelled', next_delivery: null }).eq('id', sub.id);
}
