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
