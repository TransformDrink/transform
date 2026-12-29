'use client';

import { quote } from '@/lib/pricing';
import { trackPurchase } from '@/lib/track';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.Razorpay && document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load the payment window. Check your connection and try again.'));
    document.body.appendChild(s);
  });
}

/**
 * One-tap checkout with Razorpay Magic Checkout: one request creates the order, then Razorpay's
 * window takes the phone (OTP), delivery address, coupon and payment. No account, no form on our side.
 * lines: [{ product, qty }]. Resolves when the window has opened; `onDone` / `onError` report the rest.
 */
export async function payWithMagic({ lines, router, onDone, onError, onCancel }) {
  const res = await fetch('/api/razorpay/order', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: lines.map((l) => ({ product_id: l.product.id, qty: l.qty })), mode: 'once' }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not start checkout.');
  if (!data.magic) throw new Error('Magic Checkout is not switched on.');
  await loadScript('https://checkout.razorpay.com/v1/magic-checkout.js');
  const quotes = lines.map((l) => ({ ...l, q: quote(l.product, { mode: 'once', qty: l.qty }) }));
  const subtotal = quotes.reduce((s, l) => s + (l.q?.subtotal || 0), 0);
  const rzp = new window.Razorpay({
    key: data.key_id, order_id: data.order_id, one_click_checkout: true, show_coupons: true,
    name: 'Transform', description: data.description, image: '/assets/logo.png',
    prefill: data.prefill, notes: data.notes, theme: { color: '#11089B' },
    modal: { ondismiss: () => onCancel?.() },
    handler: async (resp) => {
      try {
        const v = await fetch('/api/razorpay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...resp, razorpay_order_id: resp?.razorpay_order_id || data.order_id }) });
        const vd = await v.json();
        if (!v.ok || !vd.success) throw new Error(vd.error || 'Payment could not be verified.');
        trackPurchase({ orderId: vd.order_id, lines: quotes, subtotal, shipping: 0, mode: 'once' });
        onDone?.(vd);
        router.push(`/order/${vd.order_id}?t=${vd.token || ''}`);
        router.refresh();
      } catch (err) {
        onError?.(err.message + (resp?.razorpay_payment_id ? ' If money was deducted, email info@drinktransform.com with your payment ID ' + resp.razorpay_payment_id + '.' : ''));
      }
    },
  });
  rzp.on('payment.failed', (r) => onError?.(r?.error?.description || 'Payment failed. Please try another method.'));
  rzp.open();
}
