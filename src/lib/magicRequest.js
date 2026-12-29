import 'server-only';

/**
 * Razorpay's docs describe the Magic Checkout merchant endpoints as GET with a JSON body, but
 * the calls arrive as POST JSON or GET with query parameters depending on the setup. Read all three.
 */
export async function readMagicBody(request) {
  let body = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text);
  } catch { body = {}; }
  try {
    const url = new URL(request.url);
    for (const [k, v] of url.searchParams) if (body[k] == null) body[k] = v;
  } catch { /* ignore */ }
  return body && typeof body === 'object' ? body : {};
}

/**
 * Find our order for whatever id Razorpay sends: our order id (the receipt), the Razorpay order id
 * (with or without the `order_` prefix) or the id under one of the other key names seen in the wild.
 */
export async function findMagicOrder(db, body, select = 'id, user_id, subtotal_inr, email') {
  const raw = [body.order_id, body.razorpay_order_id, body.receipt, body.id].map((v) => String(v || '').trim()).filter(Boolean);
  for (const v of raw) {
    if (/^[0-9a-f-]{36}$/i.test(v)) {
      const { data } = await db.from('orders').select(select).eq('id', v).maybeSingle();
      if (data) return data;
    }
    const rz = v.startsWith('order_') ? v : `order_${v}`;
    const { data } = await db.from('orders').select(select).eq('razorpay_order_id', rz).maybeSingle();
    if (data) return data;
  }
  return null;
}
