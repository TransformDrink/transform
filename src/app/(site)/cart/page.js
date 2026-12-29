import CartView from '@/components/CartView';
import { getProducts } from '@/lib/products';
import { magicEnabled } from '@/lib/checkout';

export const metadata = { title: 'Your cart | Transform' };
export const dynamic = 'force-dynamic';

export default async function CartPage() {
  const products = await getProducts();
  return (
    <main className="cart-page">
      <section className="wrap">
        <header className="cart-head">
          <span className="k">Checkout · step 1 of 2</span>
          <h1>Your cart</h1>
        </header>
        <CartView products={products} magic={magicEnabled()} />
      </section>
    </main>
  );
}
