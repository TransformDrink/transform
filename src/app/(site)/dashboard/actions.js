'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function updateProfile(formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not signed in' };
  const patch = {
    full_name: formData.get('full_name')?.toString().trim() || null,
    phone: formData.get('phone')?.toString().trim() || null,
    address_line: formData.get('address_line')?.toString().trim() || null,
    city: formData.get('city')?.toString().trim() || null,
    pincode: formData.get('pincode')?.toString().trim() || null,
  };
  const { error } = await supabase.from('profiles').update(patch).eq('id', user.id);
  revalidatePath('/dashboard');
  return { error: error?.message || null };
}

export async function setSubscriptionStatus(id, status) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('subscriptions').update({ status }).eq('id', id).eq('user_id', user.id);
  revalidatePath('/dashboard');
}

export async function skipNextDelivery(id) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { data: s } = await supabase.from('subscriptions').select('interval_days, next_delivery').eq('id', id).eq('user_id', user.id).single();
  if (!s) return;
  const d = new Date(s.next_delivery || Date.now());
  d.setDate(d.getDate() + (s.interval_days || 30));
  await supabase.from('subscriptions').update({ next_delivery: d.toISOString().slice(0, 10) }).eq('id', id).eq('user_id', user.id);
  revalidatePath('/dashboard');
}

export async function setSubscriptionInterval(id, formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const days = parseInt(formData.get('interval_days'), 10);
  if (![14, 30].includes(days)) return;
  await supabase.from('subscriptions').update({ interval_days: days }).eq('id', id).eq('user_id', user.id);
  revalidatePath('/dashboard');
}
