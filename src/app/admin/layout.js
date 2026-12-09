import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import AdminNav from './AdminNav';
import './admin.css';

export const metadata = { title: 'Admin | Transform' };

export default async function AdminLayout({ children }) {
  const { user, profile } = await getSession();
  if (!user) redirect('/signin?next=/admin');
  if (profile?.role !== 'admin') redirect('/dashboard');

  const db = createAdminClient();
  const [pending, newMsgs] = await Promise.all([
    db.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    db.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'new'),
  ]);

  return (
    <section className="dash admin">
      <div className="adm">
        <aside className="adm-side">
          <div className="adm-brand">
            <span className="kick">Admin</span>
            <h1>Transform HQ</h1>
          </div>
          <AdminNav counts={{ pending: pending.count || 0, messages: newMsgs.count || 0 }} />
          <div className="adm-me">
            Signed in as
            <b>{user.email}</b>
            <div className="links">
              <Link href="/">View site</Link>
              <Link href="/dashboard">My account</Link>
            </div>
          </div>
        </aside>
        <div className="adm-main">{children}</div>
      </div>
    </section>
  );
}
