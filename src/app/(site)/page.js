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
import { getProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';


export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <main id="top">
        <Hero />
        <Story products={products} />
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
      </main>
    </>
  );
}
