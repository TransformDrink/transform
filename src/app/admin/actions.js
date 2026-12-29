'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { shipOrder } from '@/lib/ithink';
import { normalizeCode } from '@/lib/coupons';
import { normalizeAddress } from '@/lib/address';
import { cancelSubscription } from '@/lib/subscriptions';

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
  redirect('/admin/coupons');
}

export async function setCouponActive(id, active) {
  const db = await requireAdmin();
  await db.from('coupons').update({ active }).eq('id', id);
  revalidatePath('/admin/coupons');
}

export async function deleteCoupon(id) {
  const db = await requireAdmin();
  await db.from('coupons').delete().eq('id', id);
  revalidatePath('/admin/coupons');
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
