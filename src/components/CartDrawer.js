'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { inr } from '@/lib/format';
import { quote, SHIPPING_INR, packName } from '@/lib/pricing';
import { useCart } from '@/lib/cart';

/** Slide-in cart. Opens on every Add to cart and from the nav cart icon; the full page at /cart is where checkout happens. */
export default function CartDrawer({ products }) {
  const cart = useCart();
  const { open, closeCart } = cart;

  const lines = cart.items
    .map((l) => ({ product: products.find((p) => p.id === l.product_id), qty: Number(l.qty) }))
    .filter((l) => l.product && quote(l.product, { mode: 'once' }));
  const subtotal = lines.reduce((s, l) => s + quote(l.product, { mode: 'once', qty: l.qty }).subtotal, 0);
  const mrp = lines.reduce((s, l) => s + quote(l.product, { mode: 'once' }).mrp * l.qty, 0);
  const cans = lines.reduce((s, l) => s + l.product.pack_size * l.qty, 0);

  useEffect(() => {
    document.documentElement.classList.toggle('drawer-open', open);
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') closeCart(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.classList.remove('drawer-open'); };
  }, [open, closeCart]);

  return (
    <>
      <div className={`cdrawer-ov ${open ? 'open' : ''}`} onClick={closeCart} aria-hidden="true" />
      <aside className={`cdrawer ${open ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="Your cart" aria-hidden={!open}>
        <header>
          <div>
            <b>Your cart</b>
            <span className="muted">{cans ? `${cans} cans · ${lines.length} ${lines.length === 1 ? 'pack' : 'packs'}` : 'Nothing in it yet'}</span>
          </div>
          <button type="button" className="x" onClick={closeCart} aria-label="Close cart">×</button>
        </header>

        {lines.length ? (
          <ul className="cd-lines">
            {lines.map(({ product: p, qty }) => {
              const q = quote(p, { mode: 'once', qty });
              return (
                <li key={p.id}>
                  <img src="/assets/can.webp" alt="" width="34" height="88" />
                  <div className="info">
                    <b>{packName(p.pack_size)}</b>
                    <span className="muted">{p.pack_size} cans · {inr(Math.round(q.perCan))} per can</span>
                    <div className="row">
                      <div className="qty" aria-label={`Quantity of ${packName(p.pack_size)}`}>
                        <button type="button" aria-label="Decrease" onClick={() => cart.setQty(p.id, qty - 1)}>−</button>
                        <b>{qty}</b>
                        <button type="button" aria-label="Increase" onClick={() => cart.setQty(p.id, qty + 1)} disabled={qty >= 20}>+</button>
                      </div>
                      <button type="button" className="linkbtn" onClick={() => cart.remove(p.id)}>Remove</button>
                    </div>
                  </div>
                  <div className="tot"><b>{inr(q.subtotal)}</b>{q.saving > 0 && <small>Save {inr(q.saving * qty)}</small>}</div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="cd-empty">
            <p>Packs of 6, 12 and 24 cans. Citrus Blue, zero sugar.</p>
            <Link href="/product" className="btn" onClick={closeCart}>Shop packs</Link>
          </div>
        )}

        {lines.length > 0 && (
          <footer>
            <div className="sum">
              <div><span>Subtotal</span><b>{inr(subtotal)}</b></div>
              {mrp > subtotal && <div className="muted"><span>MRP {inr(mrp)} · you save</span><b>{inr(mrp - subtotal)}</b></div>}
              <small>{SHIPPING_INR ? `Delivery ${inr(SHIPPING_INR)}` : 'Delivery calculated at checkout'} · prices include GST</small>
            </div>
            <Link href="/cart" className="btn lg" onClick={closeCart}>Checkout · {inr(subtotal)}</Link>
            <button type="button" className="linkbtn more" onClick={closeCart}>Continue shopping</button>
          </footer>
        )}
      </aside>
    </>
  );
}
