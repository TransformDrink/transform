import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import SiteEffects from '@/components/SiteEffects';
import { CartProvider } from '@/lib/cart';

/** Public site + customer account: shared nav, footer and scroll effects. */
export default function SiteLayout({ children }) {
  return (
    <CartProvider>
      <Nav />
      {children}
      <Footer />
      <SiteEffects />
    </CartProvider>
  );
}
