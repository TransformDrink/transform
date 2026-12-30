'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { inr } from '@/lib/format';
import { quote, MRP_PER_CAN, SHIPPING_INR, packName, packLine } from '@/lib/pricing';
import { useCart } from '@/lib/cart';

/** Home-page buy card: three pack cards with Add to cart, plus links to the product page and cart. */
export default function BuyTeaser({ products }) {
  const cart = useCart();
  const priced = products.map((p) => ({ p, q: quote(p, { mode: 'once' }) })).filter((x) => x.q);
  const from = priced.length ? Math.min(...priced.map((x) => x.q.perCan)) : null;
  const [added, setAdded] = useState(null);
  // Phone list: one selected pack, one button (desktop shows a card per pack instead).
  const [pick, setPick] = useState(() => (products.find((p) => p.badge) || products[0] || {}).id);
  const picked = products.find((p) => p.id === pick);
  const pickedQ = picked ? quote(picked, { mode: 'once' }) : null;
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
      <h2>Transform, Citrus Blue</h2>
      <div className="pricing" aria-label="Price per can">
        <div className="pc one"><small>One can · MRP</small><b>{inr(MRP_PER_CAN)}</b></div>
        <i className="arr" aria-hidden="true">→</i>
        <div className="pc pack">
          <small>In a pack, per can</small>
          <b>{from != null ? `from ${inr(Math.round(from))}` : 'less'}</b>
          {from != null && MRP_PER_CAN > from && <em>Save up to {Math.round((MRP_PER_CAN - from) / MRP_PER_CAN * 100)}%</em>}
        </div>
      </div>
      <p className="lead pricing-note">The bigger the pack, the less each can costs.</p>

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
                  <span className="price">{inr(q.price)}</span>
                  <span className="per">{inr(Math.round(q.perCan))} per can{q.saving > 0 && <i>Save {inr(q.saving)}</i>}</span>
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

      <div className="tpick">
        <div className="rows" role="radiogroup" aria-label="Packs">
          {products.map((p) => {
            const q = quote(p, { mode: 'once' });
            const on = p.id === pick;
            return (
              <label key={p.id} className={on ? 'on' : ''}>
                <input type="radio" name="tpick" value={p.id} checked={on} onChange={() => setPick(p.id)} disabled={!q} />
                <i className="rad" aria-hidden="true" />
                <span className="nm">{p.pack_size} cans{p.badge && <em className="pill">Best value</em>}<small>{packName(p.pack_size)}</small></span>
                {q ? <span className="pr"><b>{inr(Math.round(q.perCan))}</b><small>per can · {inr(q.price)}</small></span> : <span className="pr"><small>Coming soon</small></span>}
              </label>
            );
          })}
        </div>
        <button type="button" className={`go ${added === pick ? 'done' : ''}`} disabled={!pickedQ} onClick={() => picked && add(picked)} aria-live="polite">
          <span><b>{added === pick ? 'Added ✓' : 'Add to cart'}</b><small>{picked ? `${picked.pack_size} cans${pickedQ && pickedQ.saving > 0 ? ` · Save ${inr(pickedQ.saving)}` : ''}` : ''}</small></span>
          {pickedQ && <strong>{inr(pickedQ.price)}</strong>}
        </button>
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
