'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function NavAuth({ className = '' }) {
  const [state, setState] = useState({ user: null, admin: false, ready: false });
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) { setState({ user: null, admin: false, ready: true }); return; }
    const supabase = createClient();
    let active = true;
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      let admin = false;
      if (user) {
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        admin = data?.role === 'admin';
      }
      if (active) setState({ user, admin, ready: true });
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  if (!state.ready) return <a className={className} href="/signin" aria-hidden="true" style={{ visibility: 'hidden' }}>Sign in</a>;
  if (!state.user) return <a className={className} href="/signin">Sign in</a>;
  return <a className={className} href={state.admin ? '/admin' : '/dashboard'}>{state.admin ? 'Admin' : 'Account'}</a>;
}
