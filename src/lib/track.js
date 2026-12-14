/**
 * Tiny analytics helper. Pushes GA4-style ecommerce events to the dataLayer, so they reach
 * both Google Tag Manager (as custom events) and GA4 loaded via gtag. Safe to call anywhere;
 * it is a no-op on the server or when no tag is installed.
 */
export function track(event, params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
  else window.dataLayer.push({ event, ...params });
}

/** lines: [{ product, qty, q }] as built in Checkout. Amounts in INR. */
export function trackPurchase({ orderId, lines, subtotal, shipping = 0, mode = 'once' }) {
  track('purchase', {
    transaction_id: orderId,
    currency: 'INR',
    value: subtotal + shipping,
    shipping,
    purchase_mode: mode,
    items: (lines || []).map((l) => ({
      item_id: String(l.product?.id ?? ''),
      item_name: l.product?.name || 'Transform',
      quantity: l.qty || 1,
      price: l.q && l.qty ? Math.round((l.q.subtotal / l.qty) * 100) / 100 : undefined,
    })),
  });
}
