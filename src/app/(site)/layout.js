import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import SiteEffects from '@/components/SiteEffects';
import { CartProvider } from '@/lib/cart';
import CartDrawer from '@/components/CartDrawer';
import { getProducts } from '@/lib/products';

/** Public site + customer account: shared nav, footer and scroll effects. */
export default async function SiteLayout({ children }) {
  const products = await getProducts();
  return (
    <CartProvider>
      <Nav />
      {children}
      <Footer />
      <CartDrawer products={products} />
      <SiteEffects />
    </CartProvider>
  );
}
