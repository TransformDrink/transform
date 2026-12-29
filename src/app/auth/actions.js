'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

/**
 * HQ sign-in: email + password only, and the account must already have role = admin.
 * Any failure returns the same message so the form never reveals which accounts exist.
 */
export async function adminSignIn(prevState, formData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const fail = { error: 'Wrong email or password.' };
  if (!email || !password) return fail;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data?.user) return fail;

  const { data: profile } = await createAdminClient().from('profiles').select('role').eq('id', data.user.id).maybeSingle();
  if (profile?.role !== 'admin') {
    await supabase.auth.signOut();
    return fail;
  }
  redirect('/admin');
}
