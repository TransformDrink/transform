'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { inr } from '@/lib/format';

function loadCheckout() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load the payment window. Check your connection and try again.'));
    document.body.appendChild(s);
  });
}

export default function OrderPanel({ products }) {
  const router = useRouter();
  const priced = products.filter((p) => p.price_inr != null);
  const [productId, setProductId] = useState((priced[1] || priced[0] || products[0])?.id);
  const [qty, setQty] = useState(1);
  const [subscribe, setSubscribe] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const product = useMemo(() => products.find((p) => p.id === productId) || products[0], [products, productId]);
  const canBuy = product && product.price_inr != null;
  const total = canBuy ? Number(product.price_inr) * qty : null;
  const perCan = canBuy ? Number(product.price_inr) / product.pack_size : null;

  async function buy(e) {
    e.preventDefault();
    if (!canBuy || busy) return;
    setError('');
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/signin?next=' + encodeURIComponent('/#buy')); return; }

      const res = await fetch('/api/razorpay/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.id, qty, subscribe }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start checkout.');

      await loadCheckout();
      const rzp = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        order_id: data.order_id,
        name: 'Transform',
        description: data.description,
        image: '/assets/logo.png',
        prefill: data.prefill,
        theme: { color: '#11089B' },
        modal: { ondismiss: () => { setBusy(false); setError('Payment cancelled. Your pack is still here when you are ready.'); } },
        handler: async (resp) => {
          try {
            const v = await fetch('/api/razorpay/verify', {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp),
            });
            const vd = await v.json();
            if (!v.ok || !vd.success) throw new Error(vd.error || 'Payment could not be verified.');
            router.push('/dashboard?paid=' + vd.order_id);
            router.refresh();
          } catch (err) {
            setBusy(false);
            setError(err.message + ' If money was deducted, email info@drinktransform.com with your payment ID ' + resp.razorpay_payment_id + '.');
          }
        },
      });
      rzp.on('payment.failed', (r) => {
        setBusy(false);
        setError(r?.error?.description || 'Payment failed. Please try another method.');
      });
      rzp.open();
    } catch (err) {
      setBusy(false);
      setError(err.message);
    }
  }

  return (
    <form className="order" id="packform" noValidate aria-label="Order Transform" onSubmit={buy}>
      <p className="k">Performance energy · Citrus Blue</p>
      <h2 className="rv">Choose your pack</h2>
      <p className="lead">Citrus Blue, 330 ml, zero sugar. Pick a pack size for your training routine.</p>

      <fieldset className="packs">
        <legend>Pack size</legend>
        {products.map((p) => (
          <label key={p.id}>
            <input type="radio" name="pack" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
            <span>
              <b>{p.pack_size}</b>
              <i>{p.pack_size === 1 ? 'can' : 'cans'}</i>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="qty-row">
        <span>Quantity</span>
        <div className="qty">
          <button type="button" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}>−</button>
          <b>{qty}</b>
          <button type="button" aria-label="Increase" onClick={() => setQty((q) => Math.min(20, q + 1))} disabled={qty >= 20}>+</button>
        </div>
      </div>

      <div className="price">
        <span>{canBuy ? 'Total' : 'Price per pack'}</span>
        <b>{canBuy ? inr(total) : 'To be confirmed'}</b>
        <small>
          {canBuy
            ? `${inr(product.price_inr)} per pack · ${inr(perCan)} per can · delivery in Ahmedabad included`
            : 'Final prices and checkout will be added when delivery and payment are ready.'}
        </small>
      </div>

      <label className="subs">
        <span className="t">
          <b>Subscribe and save</b>
          <i>Delivered every 4 weeks. Pause or cancel any time from your account.</i>
        </span>
        <input type="checkbox" name="subscribe" role="switch" checked={subscribe} onChange={(e) => setSubscribe(e.target.checked)} />
        <span className="sw" />
      </label>

      <button type="submit" className="btn lg" disabled={!canBuy || busy}>
        {busy ? 'Opening secure checkout…' : canBuy ? `Buy now · ${inr(total)}` : 'Coming soon'}
      </button>
      {error && <p className="note err" role="alert">{error}</p>}
      <p className="fine">Secure payments by Razorpay · UPI, cards, net banking, wallets</p>
    </form>
  );
}
