import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function proxy(request) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;
  // /admin is gated by its own layout (it renders the HQ sign-in form), so only /dashboard redirects here.
  const needsAuth = pathname.startsWith('/dashboard');

  // HQ accounts count as signed out on the storefront: no dashboard, and /signin stays open.
  let customer = user;
  if (user && (needsAuth || pathname === '/signin')) {
    const { data: p } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (p?.role === 'admin') customer = null;
  }

  if (needsAuth && !customer) {
    const url = request.nextUrl.clone();
    url.pathname = '/signin';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if (pathname === '/signin' && customer) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/signin'],
};
