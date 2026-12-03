import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Story from '@/components/Story';
import Why from '@/components/Why';
import Formula from '@/components/Formula';
import Versus from '@/components/Versus';
import SessionBanner from '@/components/SessionBanner';
import Benefits from '@/components/Benefits';
import Philosophy from '@/components/Philosophy';
import Compare from '@/components/Compare';
import Product from '@/components/Product';
import Athletes from '@/components/Athletes';
import AnyhourBanner from '@/components/AnyhourBanner';
import Faq from '@/components/Faq';
import Footer from '@/components/Footer';
import SiteEffects from '@/components/SiteEffects';

export default function Home() {
  return (
    <>
      <Nav />
      <main id="top">
        <Hero />
        <Story />
        <Why />
        <Formula />
        <Versus />
        <SessionBanner />
        <Benefits />
        <Philosophy />
        <Compare />
        <Product />
        <Athletes />
        <AnyhourBanner />
        <Faq />
        <Footer />
      </main>
      <SiteEffects />
    </>
  );
}
