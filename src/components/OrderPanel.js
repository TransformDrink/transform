'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { inr } from '@/lib/format';
import { quote, INTERVAL_LABEL, MRP_PER_CAN } from '@/lib/pricing';
import { useCart } from '@/lib/cart';
import Checkout, { ensureSignedIn } from './Checkout';

const money = (n) => inr(n);

/** Product page order panel: pick a pack, one-time or subscribe, then Buy now or Add to cart. */
export default function OrderPanel({ products }) {
  const router = useRouter();
  const cart = useCart();
  const [productId, setProductId] = useState((products.find((p) => p.pack_size === 24) || products[0])?.id);
  const [mode, setMode] = useState('once'); // once | subscribe
  const [interval, setInterval_] = useState(30);
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState('pack'); // pack | checkout
  const [busy, setBusy] = useState(false);

  const product = useMemo(() => products.find((p) => p.id === productId) || products[0], [products, productId]);
  const canSubscribe = !!product?.sub_price_inr && (product.sub_intervals || []).length > 0;
  const effectiveMode = mode === 'subscribe' && canSubscribe ? 'subscribe' : 'once';
  const q = quote(product, { mode: effectiveMode, qty });
  const once = quote(product, { mode: 'once', qty: 1 });
  const sub = canSubscribe ? quote(product, { mode: 'subscribe', qty: 1 }) : null;
  const allowedIntervals = product?.sub_intervals || [];
  const activeInterval = allowedIntervals.includes(interval) ? interval : (allowedIntervals[0] ?? interval);

  async function buyNow(e) {
    e.preventDefault();
    if (!q || busy) return;
    setBusy(true);
    try {
      if (await ensureSignedIn(router, '/product')) setStep('checkout');
    } finally { setBusy(false); }
  }

  function addToCart() {
    if (!once) return;
    cart.add(product.id, qty, `${product.name} (${product.pack_size} cans)`);
  }

  if (step === 'checkout') {
    return (
      <Checkout
        lines={[{ product, qty }]}
        mode={effectiveMode}
        interval={activeInterval}
        returnTo="/product"
        onBack={() => setStep('pack')}
        backLabel="← Change pack or quantity"
      />
    );
  }

  return (
    <form className="order" id="packform" noValidate aria-label="Order Transform" onSubmit={buyNow}>
      <p className="k">Performance energy · Citrus Blue · MRP {money(MRP_PER_CAN)} per can</p>
      <h2>Choose your pack</h2>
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
            {allowedIntervals.map((d) => (
              <button type="button" key={d} className={activeInterval === d ? 'on' : ''} onClick={() => setInterval_(d)}>{INTERVAL_LABEL[d] || `Every ${d} days`}</button>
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
          <div><span>Delivery</span><b>{q.shipping ? money(q.shipping) : 'At checkout'}</b></div>
          <div className="total"><span>{effectiveMode === 'subscribe' ? 'Charged today & each delivery' : 'Total'}</span><b>{money(q.total)}</b></div>
          <small>Prices include GST. Pack and subscription prices can&apos;t be combined with coupon codes.</small>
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
          Billed {INTERVAL_LABEL[activeInterval]?.toLowerCase() || `every ${activeInterval} days`} at {money(q.total)} per delivery. We&apos;ll show your next delivery date and amount in your account and email a reminder before each renewal. Skip, pause, change frequency or cancel any time from your account — no lock-in.
        </p>
      )}

      <div className="cta2">
        <button type="submit" className="btn lg" disabled={!q || busy}>
          {busy ? 'One moment…' : !q ? 'Coming soon' : effectiveMode === 'subscribe' ? `Subscribe · ${money(q.total)}` : `Buy now · ${money(q.total)}`}
        </button>
        {effectiveMode === 'once' && once && (
          <button type="button" className="btn lg ghost-dark" onClick={addToCart}>Add to cart</button>
        )}
      </div>
      <p className="fine">Next: delivery address, then secure payment by Razorpay · UPI, cards, net banking, wallets</p>
    </form>
  );
}
