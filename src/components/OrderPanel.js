'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { inr } from '@/lib/format';
import { quote, INTERVAL_LABEL, MRP_PER_CAN, packName, packLine } from '@/lib/pricing';
import { useCart } from '@/lib/cart';
import Checkout, { ensureSignedIn } from './Checkout';
import { payWithMagic } from '@/lib/magicCheckout';
import ProductDetails from './ProductDetails';

const money = (n) => inr(n);

/** Product page order panel: pick a pack, one-time or subscribe, then Buy now or Add to cart.
 * `magic`: Razorpay Magic Checkout is on, so Buy now opens payment straight away (no sign-in, no address form). */
export default function OrderPanel({ products, magic = false }) {
  const router = useRouter();
  const cart = useCart();
  const [productId, setProductId] = useState((products.find((p) => p.pack_size === 24) || products[0])?.id);
  const [mode, setMode] = useState('once'); // once | subscribe
  const [interval, setInterval_] = useState(30);
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState('pack'); // pack | checkout
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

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
    setBusy(true); setError('');
    try {
      if (effectiveMode === 'subscribe') {
        if (await ensureSignedIn(router, '/product')) setStep('checkout');
        setBusy(false);
      } else if (magic) {
        await payWithMagic({ lines: [{ product, qty }], router, onCancel: () => setBusy(false), onError: (m) => { setBusy(false); setError(m); } });
      } else {
        setStep('checkout'); setBusy(false);
      }
    } catch (err) { setBusy(false); setError(err.message); }
  }

  function addToCart() {
    if (!once) return;
    cart.add(product.id, qty, `${packName(product.pack_size)} (${product.pack_size} cans)`);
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
    <form className="order v3" id="packform" noValidate aria-label="Order Transform" onSubmit={buyNow}>
      <h2>Citrus Blue</h2>
      <ul className="chips" aria-label="Highlights">
        <li>100 mg caffeine</li><li>100 mg L-Theanine</li><li>0 g sugar</li><li>Electrolytes</li>
      </ul>

      <fieldset className="rows">
        <legend className="sr">Pack size</legend>
        {products.map((p) => {
          const pq = quote(p, { mode: effectiveMode === 'subscribe' && p.sub_price_inr ? 'subscribe' : 'once', qty: 1 });
          return (
            <label key={p.id} className={`row ${productId === p.id ? 'on' : ''}`}>
              <input type="radio" name="pack" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
              <i aria-hidden="true" />
              <span className="nm"><b>{packName(p.pack_size)}{p.badge && <em className="tag">{p.badge}</em>}</b><small>{p.pack_size} cans · {packLine(p.pack_size)}{pq && <> · {money(pq.perCan)} per can</>}</small></span>
              {pq && <span className="pr"><b>{money(pq.price)}</b><small>MRP {money(pq.mrp)}</small></span>}
            </label>
          );
        })}
        {once && canSubscribe && sub && (
          <label className="row sw">
            <input type="checkbox" checked={effectiveMode === 'subscribe'} onChange={(e) => setMode(e.target.checked ? 'subscribe' : 'once')} />
            <span className="nm"><b>Subscribe &amp; save {Math.round(((once.price - sub.price) / once.price) * 100)}%</b><small>{effectiveMode === 'subscribe' ? `${INTERVAL_LABEL[activeInterval] || `Every ${activeInterval} days`} · skip, pause or cancel anytime` : 'Monthly delivery · skip, pause or cancel anytime'}</small></span>
            <span className="toggle" aria-hidden="true" />
          </label>
        )}
      </fieldset>

      {effectiveMode === 'subscribe' && allowedIntervals.length > 1 && (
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
        {error && <p className="note err" role="alert">{error}</p>}
      </div>
      {effectiveMode === 'once' && once && (
        <button type="button" className="linkbtn" onClick={addToCart}>Add to cart instead</button>
      )}

      {effectiveMode === 'subscribe' && q && (
        <p className="terms">
          Billed {INTERVAL_LABEL[activeInterval]?.toLowerCase() || `every ${activeInterval} days`} at {money(q.total)} per delivery. We&apos;ll email a reminder before each renewal. Skip, pause, change frequency or cancel any time from your account.
        </p>
      )}

      <ProductDetails />
    </form>
  );
}
