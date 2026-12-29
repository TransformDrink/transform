import Link from 'next/link';
import OrderPanel from '@/components/OrderPanel';
import ProductGallery from '@/components/ProductGallery';
import { getProducts } from '@/lib/products';
import { magicEnabled } from '@/lib/checkout';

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
          <div className="pdp">
            <ProductGallery />
            <OrderPanel products={products} magic={magicEnabled()} />
          </div>
        </div>
      </section>

    </main>
  );
}
