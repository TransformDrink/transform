'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { inr } from '@/lib/format';
import { quote, MRP_PER_CAN, SHIPPING_INR, packName, packLine } from '@/lib/pricing';
import { useCart } from '@/lib/cart';

/** Home-page buy card: three pack cards with Add to cart, plus links to the product page and cart. */
export default function BuyTeaser({ products }) {
  const cart = useCart();
  const [added, setAdded] = useState(null);
  const priced = products.map((p) => ({ p, q: quote(p, { mode: 'once' }) })).filter((x) => x.q);
  const from = priced.length ? Math.min(...priced.map((x) => x.q.perCan)) : null;
  // Subscription saving vs the one-time price (what the product page shows), not vs MRP.
  const bestSub = products.filter((p) => p.sub_price_inr != null && p.price_inr).map((p) => Math.round(((Number(p.price_inr) - Number(p.sub_price_inr)) / Number(p.price_inr)) * 100)).sort((a, b) => b - a)[0];

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(null), 1600);
    return () => clearTimeout(t);
  }, [added]);

  function add(p) {
    cart.add(p.id, 1, `${packName(p.pack_size)} (${p.pack_size} cans)`);
    setAdded(p.id);
  }

  return (
    <div className="order teaser">
      <p className="k">Performance energy · Citrus Blue · MRP {inr(MRP_PER_CAN)} per can</p>
      <h2>Transform, Citrus Blue</h2>
      <p className="lead">
        330 ml, zero sugar, 100 mg caffeine paired with 100 mg L-Theanine. Pick a pack{from != null ? `, from ${inr(Math.round(from))} per can` : ''}.
      </p>

      <div className="tpacks" role="list" aria-label="Packs">
        {products.map((p) => {
          const q = quote(p, { mode: 'once' });
          const isAdded = added === p.id;
          return (
            <article key={p.id} role="listitem" className={`tpack ${p.badge ? 'best' : ''}`}>
              {p.badge && <em className="badge">{p.badge}</em>}
              <span className="cans"><b>{p.pack_size}</b> cans</span>
              <span className="pname">{packName(p.pack_size)}<small>{packLine(p.pack_size)}</small></span>
              {q ? (
                <>
                  <span className="per"><b>{inr(Math.round(q.perCan))}</b><span>per can</span></span>
                  <span className="price">{inr(q.price)} a pack{q.saving > 0 && <i>Save {inr(q.saving)}</i>}</span>
                </>
              ) : (
                <span className="price tbd">Coming soon</span>
              )}
              <button type="button" className={`add ${isAdded ? 'done' : ''}`} disabled={!q} onClick={() => add(p)} aria-live="polite">
                {isAdded ? 'Added ✓' : 'Add to cart'}
              </button>
            </article>
          );
        })}
      </div>

      {bestSub > 0 && (
        <Link href="/product" className="tsub">
          <span><b>Subscribe &amp; save {bestSub}%</b> · every 2 weeks or monthly, pause or cancel any time</span>
          <i aria-hidden="true">→</i>
        </Link>
      )}

      <div className="cta2">
        <Link href="/product" className="btn lg">View product</Link>
        <Link href="/cart" className="btn lg ghost-dark">Go to cart{cart.count ? ` (${cart.count})` : ''}</Link>
      </div>

      <ul className="trust hide-m" aria-label="Why buy direct">
        <li>{SHIPPING_INR ? `Delivery ${inr(SHIPPING_INR)}` : 'Delivery calculated at checkout'}</li>
        <li>Secure Razorpay checkout</li>
        <li>Ships from Ahmedabad, tracked</li>
      </ul>
    </div>
  );
}
