'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { shipOrder } from '@/lib/ithink';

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
