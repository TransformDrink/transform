import { NextResponse } from 'next/server';
import { SHIPPING_INR } from '@/lib/pricing';

export const runtime = 'nodejs';

/**
 * Magic Checkout "Shipping Info" endpoint (set its URL in Razorpay Dashboard → Magic Checkout →
 * Shipping Setup → API). Razorpay calls it for each address the customer picks and expects, per
 * address, the shipping methods we offer, fees in paise. We ship across India by courier (iThink);
 * cash on delivery is not offered. Razorpay sends the request without authentication, as documented.
 */
async function readBody(request) {
  try { return await request.json(); } catch { return {}; }
}

async function handle(request) {
  const body = await readBody(request);
  const fee = Math.round(Number(SHIPPING_INR || 0) * 100);
  const addresses = (Array.isArray(body?.addresses) ? body.addresses : []).map((a) => {
    const pin = String(a?.zipcode || '').replace(/\D/g, '');
    const serviceable = String(a?.country || 'IN').toUpperCase() === 'IN' && /^[1-9]\d{5}$/.test(pin);
    return {
      id: String(a?.id ?? '0'), zipcode: a?.zipcode, state_code: a?.state_code, country: a?.country || 'IN',
      serviceable,
      shipping_methods: serviceable ? [{ id: 'courier', name: fee ? 'Courier delivery' : 'Free delivery', description: 'Delivered in 3–6 days', serviceable: true, shipping_fee: fee, cod: false, cod_fee: 0 }] : [],
    };
  });
  return NextResponse.json({ addresses });
}

export const POST = handle;
export const GET = handle;
