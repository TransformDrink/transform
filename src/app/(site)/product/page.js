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
  { src: '/assets/can-shot.webp', alt: 'Transform Citrus Blue can on ice', label: 'Citrus Blue · 330 ml', tone: 'dark' },
  { src: '/assets/can-white.webp', alt: 'Transform Citrus Blue can, studio', label: 'The can', tone: 'light' },
  { src: '/assets/can-ice.webp', alt: 'Close-up of condensation on the can', label: 'Served cold', tone: 'light' },
  { src: '/assets/can-gym.webp', alt: 'Transform can on a gym floor', label: 'Before the session', tone: 'dark' },
  { src: '/assets/can-turf.webp', alt: 'Transform can on stadium turf', label: 'Any surface', tone: 'dark' },
  { src: '/assets/can-hand.webp', alt: 'Athlete holding a Transform can', label: 'One can, one session', tone: 'dark' },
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

          <section className="pdp-story" aria-label="Transform in use">
            <div className="big"><img src="/assets/can-turf.webp" alt="" loading="lazy" /><p>Made for the hour before the win. Open it cold, settle in, and give the session everything.</p></div>
            <div className="small"><img src="/assets/can-hand.webp" alt="" loading="lazy" /></div>
            <div className="small"><img src="/assets/can-gym.webp" alt="" loading="lazy" /></div>
          </section>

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
