'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { inr } from '@/lib/format';
import { quote, SHIPPING_INR, packName } from '@/lib/pricing';
import { useCart } from '@/lib/cart';
import Checkout, { ensureSignedIn } from './Checkout';

/** Cart page body: lines with quantity controls, totals, and checkout. */
export default function CartView({ products }) {
  const router = useRouter();
  const cart = useCart();
  const [step, setStep] = useState('cart');
  const [busy, setBusy] = useState(false);

  const lines = cart.items
    .map((l) => ({ product: products.find((p) => p.id === l.product_id), qty: Number(l.qty) }))
    .filter((l) => l.product && quote(l.product, { mode: 'once' }));
  const subtotal = lines.reduce((s, l) => s + quote(l.product, { mode: 'once', qty: l.qty }).subtotal, 0);
  const mrp = lines.reduce((s, l) => s + quote(l.product, { mode: 'once' }).mrp * l.qty, 0);
  const total = subtotal + (lines.length ? SHIPPING_INR : 0);

  async function checkout() {
    if (!lines.length || busy) return;
    setBusy(true);
    try { if (await ensureSignedIn(router, '/cart')) setStep('checkout'); } finally { setBusy(false); }
  }

  if (step === 'checkout') {
    return (
      <div className="cart-wrap single">
        <Checkout lines={lines} mode="once" returnTo="/cart" onBack={() => setStep('cart')} backLabel="← Back to cart" />
      </div>
    );
  }

  if (!cart.ready) return <p className="muted">Loading your cart…</p>;

  if (!lines.length) {
    return (
      <div className="cart-empty">
        <h2>Your cart is empty</h2>
        <p className="muted">Packs of 6, 12 and 24 cans, Citrus Blue, zero sugar.</p>
        <Link href="/product" className="btn">Shop packs</Link>
      </div>
    );
  }

  return (
    <div className="cart-wrap">
      <ul className="cart-lines" aria-label="Cart items">
        {lines.map(({ product: p, qty }) => {
          const q = quote(p, { mode: 'once', qty });
          return (
            <li key={p.id}>
              <img src="/assets/can.webp" alt="" width="46" height="120" />
              <div className="info">
                <b>{packName(p.pack_size)} · {p.variant}</b>
                <span className="muted">{p.pack_size} cans · {inr(q.price)} per pack · {inr(Math.round(q.perCan))} per can</span>
                <button type="button" className="linkbtn" onClick={() => cart.remove(p.id)}>Remove</button>
              </div>
              <div className="qty" aria-label={`Quantity of ${p.name}`}>
                <button type="button" aria-label="Decrease" onClick={() => cart.setQty(p.id, qty - 1)}>−</button>
                <b>{qty}</b>
                <button type="button" aria-label="Increase" onClick={() => cart.setQty(p.id, qty + 1)} disabled={qty >= 20}>+</button>
              </div>
              <div className="line-total"><b>{inr(q.subtotal)}</b>{q.saving > 0 && <small>Save {inr(q.saving * qty)}</small>}</div>
            </li>
          );
        })}
      </ul>

      <aside className="cart-summary">
        <h2>Summary</h2>
        <div className="summary">
          <div><span>Subtotal</span><b>{inr(subtotal)}</b></div>
          {mrp > subtotal && <div className="muted"><span>MRP {inr(mrp)} · you save</span><b>{inr(mrp - subtotal)}</b></div>}
          <div><span>Delivery</span><b>{SHIPPING_INR ? inr(SHIPPING_INR) : 'Free'}</b></div>
          <div className="total"><span>Total</span><b>{inr(total)}</b></div>
          <small>Prices include GST. Want a subscription? Set it up on the <Link href="/product">product page</Link>.</small>
        </div>
        <button type="button" className="btn lg" onClick={checkout} disabled={busy}>{busy ? 'One moment…' : `Checkout · ${inr(total)}`}</button>
        <Link href="/product" className="back">← Continue shopping</Link>
        <p className="fine">Secure payments by Razorpay · UPI, cards, net banking, wallets</p>
      </aside>
    </div>
  );
}
