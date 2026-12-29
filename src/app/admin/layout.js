import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { signOut } from '@/app/auth/actions';
import AdminNav from './AdminNav';
import { Avatar } from './ui';
import './admin.css';

export const metadata = {
  title: 'Transform HQ',
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Admin HQ shell. Lives at /admin, is never linked from the public site, and renders
 * without the storefront nav/footer. Non-admins are bounced to their account.
 */
export default async function HqLayout({ children }) {
  const { user, profile } = await getSession();
  if (!user) redirect('/signin?next=/admin');
  if (profile?.role !== 'admin') redirect('/dashboard');

  const db = createAdminClient();
  const [pending, newMsgs, newEnq] = await Promise.all([
    db.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'paid'),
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
            <Avatar name={profile?.full_name} email={user.email} role="admin" />
            <div>
              <b>{profile?.full_name || 'Admin'}</b>
              <span>{user.email}</span>
            </div>
          </div>
          <div className="hq-links">
            <a href="/" target="_blank" rel="noopener">View site ↗</a>
            <Link href="/dashboard">My account</Link>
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
