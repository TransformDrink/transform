'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { inr } from '@/lib/format';
import { quote, INTERVAL_LABEL, MRP_PER_CAN } from '@/lib/pricing';
import { useCart } from '@/lib/cart';
import Checkout, { ensureSignedIn } from './Checkout';
import ProductDetails from './ProductDetails';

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
    <form className="order v2" id="packform" noValidate aria-label="Order Transform" onSubmit={buyNow}>
      <p className="k">Performance energy · 330 ml · Zero sugar</p>
      <h2>Citrus Blue</h2>
      <ul className="chips" aria-label="Highlights">
        <li>100 mg caffeine</li><li>100 mg L-Theanine</li><li>0 g sugar</li><li>Electrolytes</li>
      </ul>

      {q && (
        <div className="pricebox">
          <div className="now">{money(q.price)}{effectiveMode === 'subscribe' && <u>/ delivery</u>}</div>
          <div className="was"><s>MRP {money(q.mrp)}</s><em>Save {q.savingPct}%</em></div>
          <div className="per">{money(q.perCan)} per can · {product.pack_size} cans</div>
        </div>
      )}

      <fieldset className="packs">
        <legend>Pack size</legend>
        {products.map((p) => {
          const pq = quote(p, { mode: effectiveMode === 'subscribe' && p.sub_price_inr ? 'subscribe' : 'once', qty: 1 });
          return (
            <label key={p.id} className={p.badge ? 'best' : ''}>
              <input type="radio" name="pack" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
              <span>
                {p.badge && <em className="badge">{p.badge}</em>}
                <b>{p.pack_size}</b>
                <i>cans</i>
                {pq && <strong>{money(pq.perCan)} <small>/ can</small></strong>}
              </span>
            </label>
          );
        })}
      </fieldset>

      {once && canSubscribe && sub && (
        <div className="modeseg" role="radiogroup" aria-label="Purchase type">
          <label className={effectiveMode === 'once' ? 'on' : ''}>
            <input type="radio" name="mode" value="once" checked={effectiveMode === 'once'} onChange={() => setMode('once')} />
            <span>One-time</span>
          </label>
          <label className={effectiveMode === 'subscribe' ? 'on' : ''}>
            <input type="radio" name="mode" value="subscribe" checked={effectiveMode === 'subscribe'} onChange={() => setMode('subscribe')} />
            <span>Subscribe &amp; save <b>{Math.round(((once.price - sub.price) / once.price) * 100)}%</b></span>
          </label>
        </div>
      )}

      {effectiveMode === 'subscribe' && (
        <div className="freq">
          <span>Deliver</span>
          <div className="seg">
            {allowedIntervals.map((d) => (
              <button type="button" key={d} className={activeInterval === d ? 'on' : ''} onClick={() => setInterval_(d)}>{INTERVAL_LABEL[d] || `Every ${d} days`}</button>
            ))}
          </div>
        </div>
      )}

      <div className="buyrow">
        <div className="qty" aria-label={`Quantity${effectiveMode === 'subscribe' ? ' per delivery' : ''}`}>
          <button type="button" aria-label="Decrease" onClick={() => setQty((v) => Math.max(1, v - 1))} disabled={qty <= 1}>−</button>
          <b>{qty}</b>
          <button type="button" aria-label="Increase" onClick={() => setQty((v) => Math.min(20, v + 1))} disabled={qty >= 20}>+</button>
        </div>
        <button type="submit" className="btn lg" disabled={!q || busy}>
          {busy ? 'One moment…' : !q ? 'Coming soon' : effectiveMode === 'subscribe' ? `Subscribe · ${money(q.total)}` : `Buy now · ${money(q.total)}`}
        </button>
      </div>
      {effectiveMode === 'once' && once && (
        <button type="button" className="btn lg ghost-dark addcart" onClick={addToCart}>Add to cart</button>
      )}

      <ul className="trust">
        <li>Ships from Ahmedabad</li><li>Secure Razorpay checkout</li><li>{effectiveMode === 'subscribe' ? 'Skip, pause or cancel anytime' : 'Easy replacements'}</li>
      </ul>

      {effectiveMode === 'subscribe' && q && (
        <p className="terms">
          Billed {INTERVAL_LABEL[activeInterval]?.toLowerCase() || `every ${activeInterval} days`} at {money(q.total)} per delivery. We&apos;ll email a reminder before each renewal. Skip, pause, change frequency or cancel any time from your account.
        </p>
      )}

      <ProductDetails />
    </form>
  );
}
