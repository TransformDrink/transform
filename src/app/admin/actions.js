'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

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

export async function setOrderStatus(id, status) {
  const db = await requireAdmin();
  await db.from('orders').update({ status }).eq('id', id);
  revalidatePath('/admin/orders');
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
    compare_at_inr: formData.get('compare_at_inr') ? Number(formData.get('compare_at_inr')) : null,
    active: formData.get('active') === 'on',
    sort: Number(formData.get('sort') || 0),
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
