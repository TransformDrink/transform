'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getCustomer } from '@/lib/supabase/customer';

/** Sign in / Account link in the site nav. The admin HQ is deliberately not linked from here; admin accounts show as signed out. */
export default function NavAuth({ className = '' }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  // Without Supabase configured there is nothing to load, so the link is ready immediately.
  const [state, setState] = useState({ user: null, ready: !configured });
  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    let active = true;
    const load = async () => {
      const user = await getCustomer(supabase);
      if (active) setState({ user, ready: true });
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [configured]);

  if (!state.ready) return <a className={className} href="/signin" aria-hidden="true" style={{ visibility: 'hidden' }}>Sign in</a>;
  if (!state.user) return <a className={className} href="/signin">Sign in</a>;
  return <a className={className} href="/dashboard">Account</a>;
}
