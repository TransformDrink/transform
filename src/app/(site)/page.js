import Hero from '@/components/Hero';
import Pointers from '@/components/Pointers';
import Testimonials from '@/components/Testimonials';
import DistributorBand from '@/components/DistributorBand';
import Story from '@/components/Story';
import Why from '@/components/Why';
import Formula from '@/components/Formula';
import Versus from '@/components/Versus';
import SessionBanner from '@/components/SessionBanner';
import Benefits from '@/components/Benefits';
import Compare from '@/components/Compare';
import Faq from '@/components/Faq';
import { getProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';


export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <main id="top">
        <Hero />
        <Pointers />
        <Story products={products} />
        <Why />
        <Testimonials />
        <Versus />
        <Formula />
        <SessionBanner />
        <Benefits />
        <Compare />
        <DistributorBand />
        <Faq />
      </main>
    </>
  );
}
