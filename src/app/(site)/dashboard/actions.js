'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { pauseSubscription, resumeSubscription, cancelSubscription } from '@/lib/subscriptions';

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

/** Pause, resume or cancel the customer's own subscription. The change is made on Razorpay first so no further debit happens. */
export async function setSubscriptionStatus(id, status) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const db = createAdminClient();
  const { data: sub } = await db.from('subscriptions').select('*').eq('id', id).eq('user_id', user.id).maybeSingle();
  if (!sub) return;
  try {
    if (status === 'paused' && sub.status === 'active' && sub.razorpay_subscription_id) await pauseSubscription(db, sub);
    else if (status === 'active' && sub.status === 'paused' && sub.razorpay_subscription_id) await resumeSubscription(db, sub);
    else if (status === 'cancelled') await cancelSubscription(db, sub);
  } catch (e) {
    console.error('subscription', status, e?.error?.description || e?.message);
    revalidatePath('/dashboard');
    redirect('/dashboard?suberr=1');
  }
  revalidatePath('/dashboard');
}
