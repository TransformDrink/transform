import { quote } from '@/lib/pricing';

const clampQty = (n) => Math.min(Math.max(parseInt(n, 10) || 1, 1), 20);

/**
 * Turn a checkout request body into priced lines using server-side prices.
 * body: { items: [{product_id, qty}] } (cart) or { product_id, qty } (product page), plus mode / interval_days.
 * Returns { error } on a bad request, else { lines, items, subscribe, intervalDays, subtotal, shipping }.
 */
export async function buildLines(supabase, body) {
  const subscribe = body.mode === 'subscribe' || Boolean(body.subscribe);
  const intervalDays = parseInt(body.interval_days, 10) || 30;
  const wanted = Array.isArray(body.items) && body.items.length
    ? body.items.map((i) => ({ product_id: i.product_id, qty: clampQty(i.qty) }))
    : [{ product_id: body.product_id, qty: clampQty(body.qty) }];
  if (subscribe && wanted.length !== 1) return { error: 'Subscriptions are one pack at a time.' };
  const ids = [...new Set(wanted.map((w) => w.product_id).filter(Boolean))];
  if (!ids.length) return { error: 'Nothing to order.' };

  const { data: prods } = await supabase.from('products').select('*').in('id', ids).eq('active', true);
  const byId = Object.fromEntries((prods || []).map((p) => [p.id, p]));
  const lines = [];
  for (const w of wanted) {
    const product = byId[w.product_id];
    if (!product) return { error: 'Pack not found.' };
    if (subscribe && (product.sub_price_inr == null || !(product.sub_intervals || []).includes(intervalDays))) {
      return { error: 'Subscription is not available for this pack.' };
    }
    const q = quote(product, { mode: subscribe ? 'subscribe' : 'once', qty: w.qty });
    if (!q) return { error: `${product.name} is not priced yet.` };
    lines.push({ product, qty: w.qty, q });
  }
  const subtotal = lines.reduce((s, l) => s + l.q.subtotal, 0);
  const shipping = lines[0].q.shipping;
  const items = lines.map((l) => ({ product_id: l.product.id, name: `${l.product.name} · ${l.product.variant}`, pack_size: l.product.pack_size, qty: l.qty, price_inr: l.q.price, mrp_inr: l.q.mrp, mode: l.q.mode }));
  return { lines, items, subscribe, intervalDays, subtotal, shipping };
}
