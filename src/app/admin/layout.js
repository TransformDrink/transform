import Link from 'next/link';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { signOut } from '@/app/auth/actions';
import AdminNav from './AdminNav';
import AdminLogin from './AdminLogin';
import './admin.css';

export const metadata = {
  title: 'Transform HQ',
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Admin HQ shell. Lives at /admin, is never linked from the public site, and renders
 * without the storefront nav/footer. Anyone who is not a signed-in admin gets the HQ sign-in
 * form here, never a redirect to the storefront.
 */
export default async function HqLayout({ children }) {
  const { user, profile } = await getSession();
  // Signed out: show HQ's own email + password screen here, never the storefront sign-in.
  if (!user || profile?.role !== 'admin') return <AdminLogin />;

  const db = createAdminClient();
  const [pending, newMsgs, newEnq] = await Promise.all([
    db.from('orders').select('*', { count: 'exact', head: true }).in('status', ['paid', 'placed']),
    db.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    db.from('distributor_enquiries').select('*', { count: 'exact', head: true }).eq('status', 'new'),
  ]);

  return (
    <div className="hq">
      <aside className="hq-side">
        <Link href="/admin" className="hq-brand">
          <img src="/assets/logo.png" alt="" width="26" height="26" />
          <b>Transform</b><span>HQ</span>
        </Link>

        <AdminNav counts={{ pending: pending.count || 0, messages: newMsgs.count || 0, distributors: newEnq.count || 0 }} />

        <div className="hq-foot">
          <div className="hq-user">
            <div>
              <b>{profile?.full_name || 'Admin'}</b>
              <span>{user.email}</span>
            </div>
          </div>
          <div className="hq-links">
            <a href="/" target="_blank" rel="noopener">View site ↗</a>
            <form action={signOut}><button type="submit">Sign out</button></form>
          </div>
        </div>
      </aside>

      <main className="hq-main adm">
        <div className="adm-main">{children}</div>
      </main>
    </div>
  );
}
