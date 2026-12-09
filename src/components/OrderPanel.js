'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { inr } from '@/lib/format';
import { quote, INTERVAL_LABEL, MRP_PER_CAN } from '@/lib/pricing';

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

const money = (n) => inr(n).replace('₹', '₹');

export default function OrderPanel({ products }) {
  const router = useRouter();
  const [productId, setProductId] = useState((products.find((p) => p.pack_size === 24) || products[0])?.id);
  const [mode, setMode] = useState('once'); // once | subscribe
  const [interval, setInterval_] = useState(30);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const product = useMemo(() => products.find((p) => p.id === productId) || products[0], [products, productId]);
  const canSubscribe = !!product?.sub_price_inr && (product.sub_intervals || []).length > 0;
  const effectiveMode = mode === 'subscribe' && canSubscribe ? 'subscribe' : 'once';
  const q = quote(product, { mode: effectiveMode, qty });
  const once = quote(product, { mode: 'once', qty: 1 });
  const sub = canSubscribe ? quote(product, { mode: 'subscribe', qty: 1 }) : null;

  useEffect(() => {
    const allowed = product?.sub_intervals || [];
    if (allowed.length && !allowed.includes(interval)) setInterval_(allowed[0]);
  }, [product, interval]);

  async function buy(e) {
    e.preventDefault();
    if (!q || busy) return;
    setError('');
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/signin?next=' + encodeURIComponent('/#buy')); return; }

      const res = await fetch('/api/razorpay/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.id, qty, mode: effectiveMode, interval_days: interval }),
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
      <p className="k">Performance energy · Citrus Blue · MRP {money(MRP_PER_CAN)} per can</p>
      <h2 className="rv">Choose your pack</h2>
      <p className="lead">Citrus Blue, 330 ml, zero sugar. Pick a pack size for your training routine.</p>

      <fieldset className="packs">
        <legend>Pack size</legend>
        {products.map((p) => {
          const pq = quote(p, { mode: 'once', qty: 1 });
          return (
            <label key={p.id} className={p.badge ? 'best' : ''}>
              <input type="radio" name="pack" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
              <span>
                {p.badge && <em className="badge">{p.badge}</em>}
                <b>{p.pack_size}</b>
                <i>cans</i>
                {pq && <strong>{money(pq.price)}</strong>}
                {pq && pq.saving > 0 && <small>Save {money(pq.saving)}</small>}
              </span>
            </label>
          );
        })}
      </fieldset>

      {once && (
        <div className={`modes ${canSubscribe ? '' : 'single'}`} role="radiogroup" aria-label="Purchase type">
          <label className={effectiveMode === 'once' ? 'on' : ''}>
            <input type="radio" name="mode" value="once" checked={effectiveMode === 'once'} onChange={() => setMode('once')} />
            <span className="mt">One-time purchase</span>
            <span className="mp">{money(once.price)}</span>
            <span className="ms">{money(once.perCan)} per can · save {money(once.saving)} vs MRP</span>
          </label>
          {canSubscribe && sub && (
            <label className={effectiveMode === 'subscribe' ? 'on' : ''}>
              <input type="radio" name="mode" value="subscribe" checked={effectiveMode === 'subscribe'} onChange={() => setMode('subscribe')} />
              <span className="mt">Subscribe &amp; save{product.pack_size === 24 ? ' · Best value' : ''}</span>
              <span className="mp">{money(sub.price)} <u>/ delivery</u></span>
              <span className="ms">{money(sub.perCan)} per can · save {money(sub.saving)} vs MRP</span>
            </label>
          )}
        </div>
      )}

      {effectiveMode === 'subscribe' && (
        <div className="freq">
          <span>Delivery frequency</span>
          <div className="seg">
            {(product.sub_intervals || []).map((d) => (
              <button type="button" key={d} className={interval === d ? 'on' : ''} onClick={() => setInterval_(d)}>{INTERVAL_LABEL[d] || `Every ${d} days`}</button>
            ))}
          </div>
        </div>
      )}

      <div className="qty-row">
        <span>Quantity{effectiveMode === 'subscribe' ? ' per delivery' : ''}</span>
        <div className="qty">
          <button type="button" aria-label="Decrease" onClick={() => setQty((v) => Math.max(1, v - 1))} disabled={qty <= 1}>−</button>
          <b>{qty}</b>
          <button type="button" aria-label="Increase" onClick={() => setQty((v) => Math.min(20, v + 1))} disabled={qty >= 20}>+</button>
        </div>
      </div>

      {q ? (
        <div className="summary">
          <div><span>{product.name} × {qty}</span><b>{money(q.subtotal)}</b></div>
          <div className="muted"><span>MRP {money(q.mrp * qty)} · you save</span><b>{money(q.saving * qty)}</b></div>
          <div><span>Delivery</span><b>{q.shipping ? money(q.shipping) : 'To be confirmed'}</b></div>
          <div className="total"><span>{effectiveMode === 'subscribe' ? 'Charged today & each delivery' : 'Total'}</span><b>{money(q.total)}</b></div>
          <small>Prices include GST. Pack and subscription prices can't be combined with coupon codes.</small>
        </div>
      ) : (
        <div className="price">
          <span>Price per pack</span>
          <b>To be confirmed</b>
          <small>Final prices and checkout will be added when delivery and payment are ready.</small>
        </div>
      )}

      {effectiveMode === 'subscribe' && (
        <p className="terms">
          Billed {INTERVAL_LABEL[interval]?.toLowerCase() || `every ${interval} days`} at {money(q.total)} per delivery. We'll show your next delivery date and amount in your account and email a reminder before each renewal. Skip, pause, change frequency or cancel any time from your account — no lock-in.
        </p>
      )}

      <button type="submit" className="btn lg" disabled={!q || busy}>
        {busy ? 'Opening secure checkout…' : !q ? 'Coming soon' : effectiveMode === 'subscribe' ? `Subscribe · ${money(q.total)}` : `Buy now · ${money(q.total)}`}
      </button>
      {error && <p className="note err" role="alert">{error}</p>}
      <p className="fine">Secure payments by Razorpay · UPI, cards, net banking, wallets</p>
    </form>
  );
}
