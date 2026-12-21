export const MRP_PER_CAN = 120;
export const SHIPPING_INR = Number(process.env.NEXT_PUBLIC_SHIPPING_INR ?? 0);

export const INTERVAL_LABEL = { 14: 'Every 2 weeks', 30: 'Monthly' };

/** Price lines for a product in a given mode. Savings are always vs MRP total, using the charged price. */
export function quote(product, { mode = 'once', qty = 1 } = {}) {
  if (!product) return null;
  const mrp = Number(product.mrp_inr ?? MRP_PER_CAN * product.pack_size);
  const unit = mode === 'subscribe' ? product.sub_price_inr : product.price_inr;
  if (unit == null) return null;
  const price = Number(unit);
  const saving = Math.max(0, mrp - price);
  return {
    mode,
    mrp,
    price,
    saving,
    savingPct: mrp ? Math.round((saving / mrp) * 1000) / 10 : 0,
    perCan: price / product.pack_size,
    subtotal: price * qty,
    shipping: SHIPPING_INR,
    total: price * qty + SHIPPING_INR,
  };
}

/** Client-approved pack names (from the website change brief). Keyed by pack size. */
export const PACKS = {
  6: { name: 'The Training Week Pack', line: 'One pack. Six training sessions.' },
  12: { name: 'The Performance Pack', line: 'One pack. Twelve training sessions.' },
  24: { name: "The Athlete's Monthly Pack", line: 'One pack. Twenty-four training sessions.' },
};
export const packName = (n) => PACKS[n]?.name || `Pack of ${n}`;
export const packLine = (n) => PACKS[n]?.line || `${n} cans`;
