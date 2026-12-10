'use client';

import Link from 'next/link';
import { inr } from '@/lib/format';
import { quote, MRP_PER_CAN } from '@/lib/pricing';
import { useCart } from '@/lib/cart';

/** Home-page buy card: pack list with Add to cart, plus a link to the full product page. */
export default function BuyTeaser({ products }) {
  const cart = useCart();
  const from = products.map((p) => quote(p, { mode: 'once' })).filter(Boolean).sort((a, b) => a.perCan - b.perCan)[0];

  return (
    <div className="order teaser">
      <p className="k">Performance energy · Citrus Blue · MRP {inr(MRP_PER_CAN)} per can</p>
      <h2>Transform, Citrus Blue</h2>
      <p className="lead">
        330 ml, zero sugar, 100 mg caffeine with 100 mg L-Theanine. Packs of 6, 12 and 24{from ? `, from ${inr(Math.round(from.perCan))} per can` : ''}.
      </p>

      <ul className="packlist" aria-label="Packs">
        {products.map((p) => {
          const q = quote(p, { mode: 'once' });
          return (
            <li key={p.id}>
              <div>
                <b>{p.pack_size} cans</b>
                <span className="muted">{q ? `${inr(q.price)} · ${inr(Math.round(q.perCan))} per can` : 'Price to be confirmed'}{p.badge ? ` · ${p.badge}` : ''}</span>
              </div>
              <button type="button" className="btn sm ghost-dark" disabled={!q} onClick={() => cart.add(p.id, 1, `${p.name} (${p.pack_size} cans)`)}>
                Add to cart
              </button>
            </li>
          );
        })}
      </ul>

      <div className="cta2">
        <Link href="/product" className="btn lg">View product</Link>
        <Link href="/cart" className="btn lg ghost-dark">Go to cart{cart.count ? ` (${cart.count})` : ''}</Link>
      </div>
      <p className="fine">Subscribe &amp; save, delivery details and secure Razorpay checkout are on the product page.</p>
    </div>
  );
}
