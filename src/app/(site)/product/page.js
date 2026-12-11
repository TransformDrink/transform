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
  { src: '/assets/can-wide-light.webp', alt: 'Transform Citrus Blue can on white marble', label: 'Citrus Blue · 330 ml', tone: 'light', wide: true },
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

    </main>
  );
}
