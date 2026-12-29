import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // HQ accounts never sign in on the storefront (they use /admin with email + password).
      const { data: p } = await supabase.from('profiles').select('role').eq('id', data?.user?.id).maybeSingle();
      if (p?.role === 'admin') {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/signin?error=admin`);
      }
      return NextResponse.redirect(`${origin}${next.startsWith('/') ? next : '/dashboard'}`);
    }
  }
  return NextResponse.redirect(`${origin}/signin?error=auth`);
}
