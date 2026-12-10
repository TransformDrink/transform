import Link from 'next/link';
import OrderPanel from '@/components/OrderPanel';
import Gallery from '@/components/Gallery';
import { getProducts } from '@/lib/products';

export const metadata = {
  title: 'Transform Citrus Blue · Packs of 6, 12 & 24 | Transform Performance Energy',
  description: 'Performance energy for athletes who train with intent. 100 mg caffeine, 100 mg L-Theanine, zero sugar. 330 ml, Citrus Blue. Buy packs or subscribe and save.',
};

export const dynamic = 'force-dynamic';

const SHOTS = [
  { src: '/assets/can-wide.webp', alt: 'Transform Citrus Blue can on ice', label: 'Citrus Blue · 330 ml', tone: 'dark', wide: true },
];

export default async function ProductPage() {
  const products = await getProducts();
  return (
    <main className="pdp-page">
      <section id="buy">
        <div className="wrap">
          <div className="pdp">
            <Gallery shots={SHOTS} />
            <OrderPanel products={products} />
          </div>
        </div>
      </section>

      <section className="pdp-faq" aria-label="Product details">
        <div className="wrap">
          <details>
            <summary><span>What&apos;s in your can</span><i aria-hidden="true" /></summary>
            <p>100 mg caffeine paired 1:1 with 100 mg L-Theanine, plus 3 g L-Citrulline, 2 g Beta-Alanine, 1 g L-Tyrosine, 660 mg Taurine, vitamins B6 and B12, and sodium and potassium electrolytes. Every amount is stated on the label. <Link href="/#formula">See the full formula →</Link></p>
          </details>
          <details>
            <summary><span>Delivery &amp; returns</span><i aria-hidden="true" /></summary>
            <p>Shipped from Ahmedabad by courier across India, usually within 1–4 working days of pickup. You get a tracking link in your account as soon as the parcel is booked. Damaged or wrong items are replaced or refunded, see our <a href="/refund">refund policy</a>.</p>
          </details>
          <details>
            <summary><span>Subscribe &amp; save</span><i aria-hidden="true" /></summary>
            <p>Pick a pack, choose every 2 weeks or monthly, and we charge and ship on that schedule. Skip, pause, change the frequency or cancel any time from your account, no lock-in.</p>
          </details>
        </div>
      </section>
    </main>
  );
}
