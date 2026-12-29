import 'server-only';
import crypto from 'crypto';
import { razorpay } from '@/lib/razorpay/server';
import { shipOrder } from '@/lib/ithink';
import { redeemCoupon, normalizeCode } from '@/lib/coupons';
import { normalizeAddress, normalizePhone } from '@/lib/address';
import { parseNotes } from '@/lib/orders';
import { SITE_URL } from '@/lib/siteUrl';

/** Razorpay Magic Checkout (phone OTP, saved addresses, coupons, pay: all inside Razorpay's window). Needs activation on the account. */
export const magicEnabled = () => ['1', 'true', 'yes', 'on'].includes(String(process.env.RAZORPAY_MAGIC_CHECKOUT || '').toLowerCase());
/** Cash on delivery inside Magic Checkout: on unless MAGIC_COD=0. COD_FEE_INR (default 0) is added to the order. */
export const codOffered = () => !['0', 'false', 'no', 'off'].includes(String(process.env.MAGIC_COD || '').toLowerCase());
export const codFeeInr = () => Math.max(0, Number(process.env.COD_FEE_INR || 0) || 0);
/** Statuses that mean "confirmed, ship it": prepaid or cash on delivery. */
export const CONFIRMED = ['placed', 'paid', 'packed', 'shipped', 'delivered'];

/* ---------- thank-you page token (guests have no session to prove the order is theirs) ---------- */
const tokenSecret = () => process.env.RAZORPAY_KEY_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'transform';
export const thankYouToken = (orderId) => crypto.createHmac('sha256', tokenSecret()).update(`thanks|${orderId}`).digest('hex').slice(0, 32);
export function checkThankYouToken(orderId, token) {
  const a = Buffer.from(thankYouToken(orderId)), b = Buffer.from(String(token || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ---------- Magic Checkout order payload ---------- */
const PACK_IMAGE = `${SITE_URL}/assets/can-white.webp`;
/**
 * The MRP strike-through inside Razorpay's window is behind MAGIC_SHOW_MRP=1: when the line items
 * carry a price above offer_price, Razorpay treats the cart as already discounted and shows
 * "Cart items are already at their best price" instead of the coupon box. The site itself still
 * shows MRP and savings.
 */
export function magicLineItems(lines) {
  const showMrp = process.env.MAGIC_SHOW_MRP === '1';
  return lines.map((l) => ({
    sku: l.product.id, variant_id: l.product.id,
    price: Math.round((showMrp ? l.q.mrp : l.q.price) * 100), offer_price: Math.round(l.q.price * 100), quantity: l.qty,
    name: `${l.product.name} (${l.product.pack_size} cans)`, description: `Transform Performance Energy · ${l.product.variant} · 330 ml`,
    image_url: PACK_IMAGE, product_url: `${SITE_URL}/product`,
    ...(l.product.weight_kg ? { weight: Math.round(Number(l.product.weight_kg) * 1000) } : {}),
  }));
}

/* ---------- account linking ---------- */
const cleanEmail = (e) => String(e || '').trim().toLowerCase();
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/**
 * Attach a paid order to the customer's account, creating the account (confirmed, no password) when
 * the email is new. The customer sets a password with "Forgot password" when they first want to sign in.
 * Admin accounts never receive customer orders. Returns the user id or null. Never throws.
 */
export async function linkCustomerAccount(db, order, { email, name, phone, address }) {
  try {
    const em = cleanEmail(email);
    let uid = order.user_id || null;
    if (!uid) {
      if (!validEmail(em)) return null;
      const { data: prof } = await db.from('profiles').select('id, role').ilike('email', em).maybeSingle();
      if (prof?.role === 'admin') return null;
      uid = prof?.id || null;
      if (!uid) {
        const { data, error } = await db.auth.admin.createUser({ email: em, email_confirm: true, user_metadata: { full_name: name || '' } });
        if (error) {
          // Exists in auth but has no profile row yet (or a race): find it by email.
          const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
          uid = list?.users?.find((u) => cleanEmail(u.email) === em)?.id || null;
          if (!uid) { console.error('linkCustomerAccount', error.message); return null; }
          await db.from('profiles').upsert({ id: uid, email: em }, { onConflict: 'id', ignoreDuplicates: true });
        } else uid = data.user.id;
      }
      await db.from('orders').update({ user_id: uid }).eq('id', order.id);
    }
    // Fill the profile's blanks so the next checkout is prefilled; never overwrite what the customer typed.
    const { data: p } = await db.from('profiles').select('full_name, phone, address_line, city, pincode').eq('id', uid).maybeSingle();
    if (p) {
      const a = normalizeAddress(address || {});
      const patch = {};
      if (!p.full_name && (name || a.full_name)) patch.full_name = name || a.full_name;
      if (!p.phone && (phone || a.phone)) patch.phone = normalizePhone(phone || a.phone) || null;
      if (!p.address_line && a.address_line) { patch.address_line = a.address_line; patch.city = a.city || null; patch.pincode = a.pincode || null; }
      if (Object.keys(patch).length) await db.from('profiles').update(patch).eq('id', uid);
    }
    return uid;
  } catch (e) {
    console.error('linkCustomerAccount', e?.message || e);
    return order.user_id || null;
  }
}

/* ---------- finalize a confirmed one-time order (prepaid or COD) ---------- */
/**
 * Mark the order paid (prepaid) or placed (cash on delivery), once; pull what Razorpay collected in
 * Magic Checkout (address, email, phone, coupon, shipping and COD fees, final amount) onto the row,
 * attach the account, count the coupon and book the courier. Safe to call from /verify and from the
 * webhook: the one-time work runs for whichever lands first. For Magic orders Razorpay's own order
 * status is the proof (paid / placed), so a missing payment signature is fine there.
 * Returns { ok, orderId, status, tracking_url, token } or { ok: false, error }.
 */
export async function finalizePaidOrder(db, { rzpOrderId, paymentId, trusted = false }) {
  const { data: order } = await db.from('orders').select('*').eq('razorpay_order_id', rzpOrderId).maybeSingle();
  if (!order) return { ok: false, error: 'Order not found.' };
  const notes = parseNotes(order.notes);

  let rz = null;
  if (notes.magic) {
    try { rz = await razorpay().orders.fetch(rzpOrderId); } catch (e) { console.error('orders.fetch', e?.message || e); }
    if (!trusted && !['paid', 'placed'].includes(rz?.status)) return { ok: false, error: 'Payment not completed yet.' };
  } else if (!trusted) return { ok: false, error: 'Payment verification failed.' };
  const cod = rz?.status === 'placed' || Number(rz?.cod_fee) > 0 && rz?.status !== 'paid';
  const status = cod ? 'placed' : 'paid';

  const { data: marked } = await db.from('orders').update({ status, payment_ref: paymentId || (cod ? `cod_${rzpOrderId}` : null) })
    .eq('id', order.id).in('status', ['pending', 'cancelled']).is('payment_ref', null).select('id');
  const first = Boolean(marked?.length);

  if (first) {
    let customer = { email: order.email, name: order.shipping_address?.name, phone: order.shipping_address?.phone, address: null };
    const patch = {};
    if (notes.magic) {
      // Magic Checkout: the customer typed everything in Razorpay's window; take it from the order.
      const cd = rz?.customer_details || {};
      const sa = cd.shipping_address || cd.billing_address || {};
      if (sa.line1 || sa.zipcode) {
        patch.shipping_address = {
          name: sa.name || cd.name || order.shipping_address?.name || '', phone: normalizePhone(sa.contact || cd.contact),
          line: [sa.line1, sa.line2, sa.landmark].filter(Boolean).join(', '), city: sa.city || '', state: sa.state || '', pincode: String(sa.zipcode || '').replace(/\D/g, ''),
        };
      }
      if (cd.email) patch.email = cleanEmail(cd.email);
      if (rz?.amount) patch.total_inr = Number(rz.amount) / 100;
      if (rz?.shipping_fee != null) patch.shipping_inr = Number(rz.shipping_fee) / 100;
      const promo = Array.isArray(rz?.promotions) ? rz.promotions : [];
      if (promo.length) {
        patch.coupon_code = normalizeCode(promo[0].code) || null;
        patch.discount_inr = promo.reduce((s, p) => s + Number(p.value || 0), 0) / 100;
      }
      patch.notes = JSON.stringify({ ...notes, cod: cod || undefined, cod_fee_inr: rz?.cod_fee ? Number(rz.cod_fee) / 100 : undefined, promotions: promo.map((p) => p.code) });
      if (Object.keys(patch).length) await db.from('orders').update(patch).eq('id', order.id);
      customer = {
        email: patch.email || order.email, name: patch.shipping_address?.name || customer.name, phone: patch.shipping_address?.phone || customer.phone,
        address: patch.shipping_address ? { full_name: patch.shipping_address.name, phone: patch.shipping_address.phone, address_line: patch.shipping_address.line, city: patch.shipping_address.city, pincode: patch.shipping_address.pincode } : null,
      };
    } else if (order.shipping_address) {
      const s = order.shipping_address;
      customer.address = { full_name: s.name, phone: s.phone, address_line: s.line, city: s.city, pincode: s.pincode };
    }
    await linkCustomerAccount(db, order, customer);
    await redeemCoupon(db, patch.coupon_code || order.coupon_code);
  }

  // Book the courier straight away so the customer gets a tracking link.
  const { data: now } = await db.from('orders').select('awb, tracking_url').eq('id', order.id).maybeSingle();
  let tracking_url = now?.tracking_url || null;
  if (!now?.awb) {
    const shipment = await shipOrder(db, order.id);
    if (shipment.ok) tracking_url = shipment.tracking_url;
  }
  return { ok: true, orderId: order.id, status, tracking_url, token: thankYouToken(order.id) };
}
