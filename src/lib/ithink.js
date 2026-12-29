import 'server-only';

/**
 * iThink Logistics (api_v3) client.
 * Docs: https://docs.ithinklogistics.com — every call is a POST with the credentials in the JSON body.
 *
 * Env:
 *   ITHINK_ACCESS_TOKEN, ITHINK_SECRET_KEY   from the iThink dashboard / support team
 *   ITHINK_PICKUP_ADDRESS_ID                   warehouse id (must be "approved" on iThink)
 *   ITHINK_RETURN_ADDRESS_ID                   optional, defaults to the pickup id
 *   ITHINK_LOGISTICS                           optional courier override (delhivery, bluedart, xpressbees, ecom, ekart)
 *   ITHINK_API_BASE                            optional, default https://my.ithinklogistics.com/api_v3
 *   ITHINK_STORE_ID                            optional
 */

const BASE = (process.env.ITHINK_API_BASE || 'https://my.ithinklogistics.com/api_v3').replace(/\/$/, '');
const TRACK_BASE = process.env.ITHINK_TRACK_API_BASE || 'https://api.ithinklogistics.com/api_v3';

export function ithinkConfigured() {
  return Boolean(process.env.ITHINK_ACCESS_TOKEN && process.env.ITHINK_SECRET_KEY && process.env.ITHINK_PICKUP_ADDRESS_ID);
}

function creds() {
  return { access_token: process.env.ITHINK_ACCESS_TOKEN, secret_key: process.env.ITHINK_SECRET_KEY };
}

async function post(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: { ...data, ...creds() } }),
    cache: 'no-store',
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new Error(`iThink returned non-JSON (${res.status}): ${text.slice(0, 200)}`); }
  return json;
}

const ddmmyyyy = (d) => {
  const x = new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(x.getDate())}-${p(x.getMonth() + 1)}-${x.getFullYear()}`;
};

/** Combine item parcels: weights add up, the box takes the largest footprint and stacked height. */
function parcel(items, productsById) {
  let weight = 0, length = 0, width = 0, height = 0;
  for (const it of items || []) {
    const p = productsById[it.product_id] || {};
    const qty = Number(it.qty) || 1;
    weight += Number(p.weight_kg || 0.5) * qty;
    length = Math.max(length, Number(p.length_cm || 20));
    width = Math.max(width, Number(p.width_cm || 15));
    height += Number(p.height_cm || 15) * qty;
  }
  return { weight: Math.max(0.1, +weight.toFixed(2)), length: length || 20, width: width || 15, height: height || 15 };
}

let pickupPincodeCache = null;
/** Pincode of the configured pickup warehouse (fetched once per server process). */
async function pickupPincode() {
  if (pickupPincodeCache) return pickupPincodeCache;
  if (process.env.ITHINK_PICKUP_PINCODE) return (pickupPincodeCache = process.env.ITHINK_PICKUP_PINCODE);
  const res = await post(`${BASE}/warehouse/get.json`, { warehouse_id: process.env.ITHINK_PICKUP_ADDRESS_ID });
  const wh = (res?.data || []).find((w) => String(w.id) === String(process.env.ITHINK_PICKUP_ADDRESS_ID)) || (res?.data || [])[0];
  const pin = String(wh?.pincode || '').replace(/\D/g, '');
  if (/^\d{6}$/.test(pin)) pickupPincodeCache = pin;
  return pickupPincodeCache;
}

/** Cheapest courier that serves the lane for a prepaid parcel, from iThink's rate API. */
export async function cheapestCourier({ toPincode, box, mrp, cod = false }) {
  const from = await pickupPincode();
  if (!from) return null;
  const res = await post(`${BASE}/rate/check.json`, {
    from_pincode: from, to_pincode: String(toPincode),
    shipping_length_cms: String(box.length), shipping_width_cms: String(box.width), shipping_height_cms: String(box.height),
    shipping_weight_kg: String(box.weight), order_type: 'forward', payment_method: cod ? 'cod' : 'prepaid', product_mrp: String(mrp),
  });
  const data = res?.data;
  const rows = (Array.isArray(data) ? data : Object.values(data || {})).filter((r) => r && typeof r === 'object' && r.logistic_name);
  const ok = rows.filter((r) => cod ? (r.cod == null || String(r.cod).toUpperCase() === 'Y') : (r.prepaid == null || String(r.prepaid).toUpperCase() === 'Y'));
  ok.sort((a, b) => Number(a.rate) - Number(b.rate));
  const best = ok[0];
  return best ? { name: String(best.logistic_name).toLowerCase().replace(/\s+/g, ''), rate: Number(best.rate), tat: best.delivery_tat } : null;
}

/**
 * Book a forward prepaid shipment for a paid order and store the AWB + tracking link on it.
 * Idempotent: an order that already has an AWB is returned as-is. Never throws; failures are
 * recorded in orders.shipment_error so an admin can retry.
 */
export async function shipOrder(db, orderId) {
  const { data: order } = await db.from('orders').select('*, profiles(email)').eq('id', orderId).single();
  if (!order) return { ok: false, error: 'Order not found' };
  if (order.awb) return { ok: true, awb: order.awb, tracking_url: order.tracking_url, courier: order.courier };

  const fail = async (error) => {
    await db.from('orders').update({ shipment_status: 'failed', shipment_error: String(error).slice(0, 500) }).eq('id', orderId);
    return { ok: false, error: String(error) };
  };

  if (!ithinkConfigured()) return fail('iThink is not configured (ITHINK_ACCESS_TOKEN / SECRET_KEY / PICKUP_ADDRESS_ID).');
  const a = order.shipping_address || {};
  if (!a.line || !(a.pincode || a.pin)) return fail('Order has no delivery address.');

  const ids = (order.items || []).map((i) => i.product_id).filter(Boolean);
  const { data: prods } = ids.length ? await db.from('products').select('id, weight_kg, length_cm, width_cm, height_cm').in('id', ids) : { data: [] };
  const byId = Object.fromEntries((prods || []).map((p) => [p.id, p]));
  const box = parcel(order.items, byId);
  // Cash on delivery (Magic Checkout): the courier collects the full amount; the COD fee is already inside total_inr.
  const cod = order.status === 'placed';
  let codFee = 0;
  try { codFee = Number(JSON.parse(order.notes || '{}').cod_fee_inr || 0); } catch { codFee = 0; }

  const shipment = {
    waybill: '',
    order: order.id.slice(0, 8).toUpperCase(),
    sub_order: '',
    order_date: ddmmyyyy(order.created_at),
    total_amount: String(order.total_inr),
    name: a.name || '',
    company_name: '',
    add: a.line || '',
    add2: '',
    add3: '',
    pin: String(a.pincode || a.pin || ''),
    city: a.city || '',
    state: '',
    country: 'India',
    phone: String(a.phone || ''),
    alt_phone: '',
    email: order.profiles?.email || order.email || '',
    is_billing_same_as_shipping: 'yes',
    billing_name: a.name || '',
    billing_company_name: '',
    billing_add: a.line || '',
    billing_add2: '',
    billing_add3: '',
    billing_pin: String(a.pincode || a.pin || ''),
    billing_city: a.city || '',
    billing_state: '',
    billing_country: 'India',
    billing_phone: String(a.phone || ''),
    billing_alt_phone: '',
    billing_email: order.profiles?.email || order.email || '',
    products: (order.items || []).map((i) => ({
      product_name: i.name || 'Transform Performance Energy',
      product_sku: i.product_id || '',
      product_quantity: String(i.qty || 1),
      product_price: String(i.price_inr ?? 0),
      product_tax_rate: '',
      product_hsn_code: '',
      product_discount: '',
    })),
    shipment_length: String(box.length),
    shipment_width: String(box.width),
    shipment_height: String(box.height),
    weight: String(box.weight),
    shipping_charges: String(order.shipping_inr || 0),
    giftwrap_charges: '0',
    transaction_charges: '0',
    total_discount: '0',
    first_attemp_discount: '0',
    cod_charges: cod ? String(codFee) : '0',
    advance_amount: '0',
    cod_amount: cod ? String(order.total_inr) : '0',
    payment_mode: cod ? 'COD' : 'Prepaid',
    reseller_name: '',
    eway_bill_number: '',
    gst_number: '',
    return_address_id: process.env.ITHINK_RETURN_ADDRESS_ID || process.env.ITHINK_PICKUP_ADDRESS_ID,
  };

  // Courier: forced via env, else the cheapest one that serves this pincode today.
  let logistics = process.env.ITHINK_LOGISTICS || '';
  if (!logistics) {
    try {
      const best = await cheapestCourier({ toPincode: shipment.pin, box, mrp: order.total_inr, cod });
      if (best) logistics = best.name;
    } catch { /* fall through: let iThink choose */ }
  }
  const payload = {
    shipments: [shipment],
    pickup_address_id: process.env.ITHINK_PICKUP_ADDRESS_ID,
    logistics,
    s_type: /^(delhivery|bluedart)$/.test(logistics) ? 'surface' : '',
    order_type: '',
    api_source: '1',
    ...(process.env.ITHINK_STORE_ID ? { store_id: process.env.ITHINK_STORE_ID } : {}),
  };

  let res;
  try { res = await post(`${BASE}/order/add.json`, payload); } catch (e) { return fail(e.message); }

  const first = res?.data?.['1'] || res?.data?.[1] || Object.values(res?.data || {})[0];
  const ok = res?.status === 'success' && first?.waybill;
  if (!ok) {
    const msg = first?.remark || res?.html_message || res?.message || JSON.stringify(res).slice(0, 300);
    return fail(msg || 'iThink did not return a waybill');
  }

  const row = {
    awb: String(first.waybill),
    courier: first.logistic_name || null,
    tracking_url: first.tracking_url || `https://ithinklogistics.co.in/postship/tracking/${first.waybill}`,
    shipment_status: 'created',
    shipment_error: null,
  };
  await db.from('orders').update(row).eq('id', orderId);
  return { ok: true, ...row };
}

/** Latest status for up to 10 AWBs (comma-separated). */
export async function trackAwb(awbList) {
  const res = await post(`${TRACK_BASE}/order/track.json`, { awb_number_list: awbList });
  return res?.data || {};
}

/**
 * Map an iThink tracking record to our order pipeline.
 * Returns { status, shipment_status } where status is null when the order status should not move.
 */
export function classifyTracking(t) {
  const text = String(t?.current_status || '').toLowerCase();
  const code = String(t?.current_status_code || '').toUpperCase();
  if (code === 'DL' || /^delivered/.test(text)) return { status: 'delivered', shipment_status: 'delivered' };
  if (/rto|return/.test(text) || code.startsWith('RTO')) return { status: null, shipment_status: 'rto' };
  if (/cancel/.test(text) || code === 'CAN') return { status: null, shipment_status: 'cancelled' };
  if (/undeliver|ndr|failed/.test(text) || code === 'UD' || code === 'NDR') return { status: 'shipped', shipment_status: 'undelivered' };
  if (/out for delivery|in transit|picked|pickup done|dispatch|shipped|reached|arrived|bagged/.test(text) || ['PUD', 'IT', 'OFD', 'RAD', 'OT'].includes(code)) {
    return { status: 'shipped', shipment_status: 'in_transit' };
  }
  return { status: null, shipment_status: null };
}

let lastSync = 0;
/**
 * Pull the latest courier status for booked orders that are not delivered yet and move them
 * along the pipeline (paid/packed -> shipped -> delivered). Never throws. Throttled to once per
 * minute per server instance so admin and dashboard loads don't hammer iThink; pass force for cron.
 */
export async function syncShipments(db, { userId = null, force = false, limit = 50 } = {}) {
  if (!process.env.ITHINK_ACCESS_TOKEN || !process.env.ITHINK_SECRET_KEY) return { synced: 0 };
  if (!force && Date.now() - lastSync < 60_000) return { synced: 0, throttled: true };
  lastSync = Date.now();
  try {
    let q = db.from('orders').select('id, awb, status, shipment_status, shipped_at')
      .not('awb', 'is', null).in('status', ['placed', 'paid', 'packed', 'shipped']).order('created_at', { ascending: false }).limit(limit);
    if (userId) q = q.eq('user_id', userId);
    const { data: rows } = await q;
    if (!rows?.length) return { synced: 0 };
    let synced = 0;
    for (let i = 0; i < rows.length; i += 10) {
      const batch = rows.slice(i, i + 10);
      const data = await trackAwb(batch.map((r) => r.awb).join(','));
      for (const r of batch) {
        const t = data[r.awb] || Object.values(data).find((x) => x?.awb_no === r.awb);
        if (!t) continue;
        const c = classifyTracking(t);
        const patch = {};
        if (c.shipment_status && c.shipment_status !== r.shipment_status) patch.shipment_status = c.shipment_status;
        if (c.status === 'delivered' && r.status !== 'delivered') patch.status = 'delivered';
        if (c.status === 'shipped' && ['placed', 'paid', 'packed'].includes(r.status)) patch.status = 'shipped';
        if ((c.status === 'shipped' || c.status === 'delivered') && !r.shipped_at) patch.shipped_at = new Date().toISOString();
        if (!Object.keys(patch).length) continue;
        const { error } = await db.from('orders').update(patch).eq('id', r.id);
        if (!error) synced++;
      }
    }
    return { synced };
  } catch (e) {
    console.error('syncShipments', e?.message || e);
    return { synced: 0, error: String(e?.message || e) };
  }
}
