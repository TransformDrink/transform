import { createClient } from '@/lib/supabase/server';

export const FALLBACK_PRODUCTS = [
  { id: 'p6', name: 'Pack of 6', variant: 'Citrus Blue', pack_size: 6, mrp_inr: 720, price_inr: 699, sub_price_inr: null, sub_intervals: [], badge: null },
  { id: 'p12', name: 'Pack of 12', variant: 'Citrus Blue', pack_size: 12, mrp_inr: 1440, price_inr: 1296, sub_price_inr: 1224, sub_intervals: [14, 30], badge: null },
  { id: 'p24', name: 'Pack of 24', variant: 'Citrus Blue', pack_size: 24, mrp_inr: 2880, price_inr: 2448, sub_price_inr: 2304, sub_intervals: [30], badge: 'Best value per can' },
];

/** Active packs for the storefront, newest pricing from Supabase with a static fallback. */
export async function getProducts() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('products').select('id, name, variant, pack_size, price_inr, mrp_inr, sub_price_inr, sub_intervals, badge').eq('active', true).order('sort');
    return data?.length ? data : FALLBACK_PRODUCTS;
  } catch {
    return FALLBACK_PRODUCTS;
  }
}
