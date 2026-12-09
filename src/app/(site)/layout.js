import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import SiteEffects from '@/components/SiteEffects';

/** Public site + customer account: shared nav, footer and scroll effects. */
export default function SiteLayout({ children }) {
  return (
    <>
      <Nav />
      {children}
      <Footer />
      <SiteEffects />
    </>
  );
}
