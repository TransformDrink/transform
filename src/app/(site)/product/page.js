import Link from 'next/link';
import OrderPanel from '@/components/OrderPanel';
import { getProducts } from '@/lib/products';

export const metadata = {
  title: 'Transform Citrus Blue · Packs of 6, 12 & 24 | Transform Performance Energy',
  description: 'Performance energy for athletes who train with intent. 100 mg caffeine, 100 mg L-Theanine, zero sugar. 330 ml, Citrus Blue. Buy packs or subscribe and save.',
};

export const dynamic = 'force-dynamic';

export default async function ProductPage() {
  const products = await getProducts();
  return (
    <main className="pdp-page">
      <section id="buy">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Citrus Blue</span></nav>
          <div className="pdp">
            <div className="stage">
              <div className="meta">
                <span>Citrus Blue</span>
                <span>330 ml · Zero sugar</span>
              </div>
              <img src="/assets/can.webp" alt="Transform Performance Energy, Citrus Blue, 330 ml can" width="461" height="1200" fetchPriority="high" />
              <div className="specs">
                <div><span>Caffeine</span><b>100 mg</b></div>
                <div><span>Sugar</span><b>0 g</b></div>
                <div><span>Serving</span><b>One can</b></div>
                <div><span>Ingredients</span><b>6, stated</b></div>
              </div>
            </div>
            <OrderPanel products={products} />
          </div>

          <div className="pdp-info">
            <article>
              <h3>What&apos;s in your can</h3>
              <p>100 mg caffeine paired 1:1 with 100 mg L-Theanine, plus 3 g L-Citrulline, 2 g Beta-Alanine, 1 g L-Tyrosine, 660 mg Taurine, vitamins B6 and B12, and sodium and potassium electrolytes. Every amount is stated on the label. <Link href="/#formula">See the full formula →</Link></p>
            </article>
            <article>
              <h3>Delivery &amp; returns</h3>
              <p>Shipped from Ahmedabad by courier across India, usually within 1–4 working days of pickup. You get a tracking link in your account as soon as the parcel is booked. Damaged or wrong items are replaced or refunded, see our <a href="/refund">refund policy</a>.</p>
            </article>
            <article>
              <h3>Subscribe &amp; save</h3>
              <p>Pick a pack, choose every 2 weeks or monthly, and we charge and ship on that schedule. Skip, pause, change the frequency or cancel any time from your account, no lock-in.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
