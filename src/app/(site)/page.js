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
import { createClient } from '@/lib/supabase/server';

const FALLBACK_PRODUCTS = [
  { id: 'p6', name: 'Pack of 6', variant: 'Citrus Blue', pack_size: 6, mrp_inr: 720, price_inr: 699, sub_price_inr: null, sub_intervals: [], badge: null },
  { id: 'p12', name: 'Pack of 12', variant: 'Citrus Blue', pack_size: 12, mrp_inr: 1440, price_inr: 1296, sub_price_inr: 1224, sub_intervals: [14, 30], badge: null },
  { id: 'p24', name: 'Pack of 24', variant: 'Citrus Blue', pack_size: 24, mrp_inr: 2880, price_inr: 2448, sub_price_inr: 2304, sub_intervals: [30], badge: 'Best value per can' },
];

export const dynamic = 'force-dynamic';

async function getProducts() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('products').select('id, name, variant, pack_size, price_inr, mrp_inr, sub_price_inr, sub_intervals, badge').eq('active', true).order('sort');
    return data?.length ? data : FALLBACK_PRODUCTS;
  } catch {
    return FALLBACK_PRODUCTS;
  }
}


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
