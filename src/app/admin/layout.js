import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import AdminNav from './AdminNav';

export const metadata = { title: 'Admin | Transform' };

export default async function AdminLayout({ children }) {
  const { user, profile } = await getSession();
  if (!user) redirect('/signin?next=/admin');
  if (profile?.role !== 'admin') redirect('/dashboard');
  return (
    <section className="dash admin">
      <header className="dash-head">
        <div>
          <span className="kick">Admin</span>
          <h1>Transform HQ</h1>
          <p className="muted">Signed in as {user.email}</p>
        </div>
        <AdminNav />
      </header>
      {children}
    </section>
  );
}
