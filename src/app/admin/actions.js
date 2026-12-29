'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { shipOrder } from '@/lib/ithink';
import { normalizeCode } from '@/lib/coupons';
import { normalizeAddress } from '@/lib/address';
import { cancelSubscription } from '@/lib/subscriptions';
import { parseLatLng, STORE_TYPES } from '@/lib/stores';

async function requireAdmin() {
  const { user, profile } = await getSession();
  if (!user || profile?.role !== 'admin') throw new Error('Not allowed');
  return createAdminClient();
}

export async function setMessageStatus(id, status) {
  const db = await requireAdmin();
  await db.from('contact_messages').update({ status }).eq('id', id);
  revalidatePath('/admin/messages');
}

export async function setEnquiryStatus(id, status) {
  const db = await requireAdmin();
  await db.from('distributor_enquiries').update({ status }).eq('id', id);
  revalidatePath('/admin/distributors');
}

export async function setOrderStatus(id, status) {
  const db = await requireAdmin();
  await db.from('orders').update({ status }).eq('id', id);
  revalidatePath('/admin/orders');
}

export async function createShipment(id) {
  const db = await requireAdmin();
  await shipOrder(db, id);
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
}

export async function setUserRole(id, role) {
  const db = await requireAdmin();
  await db.from('profiles').update({ role }).eq('id', id);
  revalidatePath('/admin/users');
}

export async function saveUserProfile(formData) {
  const db = await requireAdmin();
  const id = formData.get('id')?.toString();
  if (!id) redirect('/admin/users');
  const a = normalizeAddress({
    full_name: formData.get('full_name'), phone: formData.get('phone'), address_line: formData.get('address_line'),
    city: formData.get('city'), pincode: formData.get('pincode'),
  });
  const fail = (msg) => redirect(`/admin/users?edit=${id}&error=${encodeURIComponent(msg)}`);
  if (a.phone && !/^[6-9]\d{9}$/.test(a.phone)) fail('Phone must be a 10-digit Indian mobile number.');
  if (a.pincode && !/^[1-9]\d{5}$/.test(a.pincode)) fail('PIN code must be 6 digits.');
  const row = { full_name: a.full_name || null, phone: a.phone || null, address_line: a.address_line || null, city: a.city || null, pincode: a.pincode || null };
  const { error } = await db.from('profiles').update(row).eq('id', id);
  if (error) fail(error.message);
  revalidatePath('/admin/users');
  revalidatePath('/admin/orders');
  redirect('/admin/users');
}

export async function saveProduct(formData) {
  const db = await requireAdmin();
  const id = formData.get('id')?.toString();
  const row = {
    name: formData.get('name')?.toString().trim(),
    variant: formData.get('variant')?.toString().trim() || 'Citrus Blue',
    pack_size: Number(formData.get('pack_size') || 1),
    price_inr: formData.get('price_inr') ? Number(formData.get('price_inr')) : null,
    mrp_inr: formData.get('mrp_inr') ? Number(formData.get('mrp_inr')) : null,
    sub_price_inr: formData.get('sub_price_inr') ? Number(formData.get('sub_price_inr')) : null,
    sub_intervals: String(formData.get('sub_intervals') || '').split(',').map((x) => parseInt(x, 10)).filter((n) => n > 0),
    badge: formData.get('badge')?.toString().trim() || null,
    active: formData.get('active') === 'on',
    sort: Number(formData.get('sort') || 0),
    weight_kg: formData.get('weight_kg') ? Number(formData.get('weight_kg')) : null,
    length_cm: formData.get('length_cm') ? Number(formData.get('length_cm')) : null,
    width_cm: formData.get('width_cm') ? Number(formData.get('width_cm')) : null,
    height_cm: formData.get('height_cm') ? Number(formData.get('height_cm')) : null,
  };
  if (id) await db.from('products').update(row).eq('id', id);
  else await db.from('products').insert(row);
  revalidatePath('/admin/products');
  revalidatePath('/');
}

export async function deleteProduct(id) {
  const db = await requireAdmin();
  await db.from('products').delete().eq('id', id);
  revalidatePath('/admin/products');
}

/* ---------- coupons ---------- */
const num = (v) => (v == null || String(v).trim() === '' ? null : Number(v));

export async function saveCoupon(formData) {
  const db = await requireAdmin();
  const id = formData.get('id')?.toString() || null;
  const code = normalizeCode(formData.get('code'));
  const kind = formData.get('kind') === 'flat' ? 'flat' : 'percent';
  const value = num(formData.get('value'));
  const fail = (msg) => redirect(`/admin/coupons?error=${encodeURIComponent(msg)}`);
  if (!code || code.length < 3) fail('Code needs at least 3 letters or digits.');
  if (!(value > 0)) fail('Enter the discount amount.');
  if (kind === 'percent' && value > 100) fail('Percent discount cannot be more than 100.');
  const expires = formData.get('expires_at')?.toString();
  const row = {
    code, kind, value,
    min_order_inr: num(formData.get('min_order_inr')) ?? 0,
    max_discount_inr: kind === 'percent' ? num(formData.get('max_discount_inr')) : null,
    max_uses: num(formData.get('max_uses')),
    per_user_limit: num(formData.get('per_user_limit')),
    applies_to: ['all', 'once', 'subscribe'].includes(formData.get('applies_to')) ? formData.get('applies_to') : 'all',
    expires_at: expires ? new Date(`${expires}T23:59:59+05:30`).toISOString() : null,
    note: formData.get('note')?.toString().trim() || null,
    active: formData.get('active') === 'on',
  };
  const { error } = id ? await db.from('coupons').update(row).eq('id', id) : await db.from('coupons').insert(row);
  if (error) fail(error.code === '23505' ? `Code ${code} already exists.` : error.code === '42P01' ? 'Run supabase/coupons.sql first.' : error.message);
  revalidatePath('/admin/coupons');
  revalidateTag('coupons', 'max');
  redirect('/admin/coupons');
}

export async function setCouponActive(id, active) {
  const db = await requireAdmin();
  await db.from('coupons').update({ active }).eq('id', id);
  revalidatePath('/admin/coupons');
  revalidateTag('coupons', 'max');
}

export async function deleteCoupon(id) {
  const db = await requireAdmin();
  await db.from('coupons').delete().eq('id', id);
  revalidatePath('/admin/coupons');
  revalidateTag('coupons', 'max');
}

/** HQ: cancel a customer's subscription on Razorpay (no further debits) and mirror it here. */
export async function adminCancelSubscription(id) {
  const db = await requireAdmin();
  const { data: sub } = await db.from('subscriptions').select('*').eq('id', id).maybeSingle();
  if (!sub) return;
  try { await cancelSubscription(db, sub); }
  catch (e) { console.error('adminCancelSubscription', e?.error?.description || e?.message); redirect('/admin/subscriptions?error=' + encodeURIComponent('Razorpay refused: ' + (e?.error?.description || 'try again'))); }
  revalidatePath('/admin/subscriptions'); revalidatePath('/dashboard');
}

/* ---------- stores (store locator) ---------- */
const str = (v) => (v == null ? '' : String(v).trim());

/** Coordinates from a Google Maps link; short links (maps.app.goo.gl, goo.gl/maps) are followed to the full URL first. */
async function coordsFromMapsLink(link) {
  if (!link) return null;
  const direct = parseLatLng(link);
  if (direct) return direct;
  if (!/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl|g\.co|maps\.google\.[a-z.]+|www\.google\.[a-z.]+\/maps)/i.test(link)) return null;
  let url = link;
  for (let hop = 0; hop < 4; hop++) {
    let res;
    try { res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0' } }); } catch { return null; }
    const found = parseLatLng(url);
    if (found) return found;
    const next = res.headers.get('location');
    if (!next) return parseLatLng(res.url || '') || null;
    url = new URL(next, url).toString();
  }
  return parseLatLng(url);
}

export async function saveStore(formData) {
  const db = await requireAdmin();
  const id = str(formData.get('id')) || null;
  const back = id ? `/admin/stores?edit=${id}` : '/admin/stores?add=1';
  const fail = (msg) => redirect(`${back}&error=${encodeURIComponent(msg)}`);
  const row = {
    name: str(formData.get('name')), type: str(formData.get('type')) || 'Nutrition store',
    address: str(formData.get('address')), area: str(formData.get('area')) || null,
    city: str(formData.get('city')), state: str(formData.get('state')),
    pincode: str(formData.get('pincode')) || null, phone: str(formData.get('phone')).replace(/[^\d+ ]/g, '') || null,
    hours: str(formData.get('hours')) || null,
    active: formData.get('active') === 'on', sort: Number(formData.get('sort') || 0),
  };
  if (!row.name || !row.address || !row.city || !row.state) fail('Name, address, city and state are required.');
  if (!STORE_TYPES.includes(row.type)) row.type = 'Other';
  if (row.pincode && !/^[1-9]\d{5}$/.test(row.pincode)) fail('PIN code must be 6 digits.');
  // Coordinates: typed lat/lng, else parsed from a pasted Google Maps link.
  const lat = Number(formData.get('lat')), lng = Number(formData.get('lng'));
  const typed = formData.get('lat') && formData.get('lng') && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  const fromLink = await coordsFromMapsLink(str(formData.get('maps_link')));
  const coords = fromLink || typed;
  if (!coords || Math.abs(coords.lat) > 90 || Math.abs(coords.lng) > 180) fail('Paste a Google Maps link (with @lat,lng in it) or type the latitude and longitude.');
  row.lat = coords.lat; row.lng = coords.lng;
  const { error } = id ? await db.from('stores').update(row).eq('id', id) : await db.from('stores').insert(row);
  if (error) fail(error.code === '42P01' ? 'Run supabase/stores.sql first.' : error.message);
  revalidatePath('/admin/stores'); revalidatePath('/stores');
  redirect('/admin/stores');
}

export async function setStoreActive(id, active) {
  const db = await requireAdmin();
  await db.from('stores').update({ active }).eq('id', id);
  revalidatePath('/admin/stores'); revalidatePath('/stores');
}

export async function deleteStore(id) {
  const db = await requireAdmin();
  await db.from('stores').delete().eq('id', id);
  revalidatePath('/admin/stores'); revalidatePath('/stores');
}
