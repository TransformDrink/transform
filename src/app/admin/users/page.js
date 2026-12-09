import { createAdminClient } from '@/lib/supabase/admin';
import { date } from '@/lib/format';
import { setUserRole } from '../actions';
import { Who, Empty, Head } from '../ui';

export default async function Users() {
  const db = createAdminClient();
  const { data: rows } = await db.from('profiles').select('*').order('created_at', { ascending: false });
  const admins = (rows || []).filter((u) => u.role === 'admin').length;

  return (
    <>
      <Head title="Customers">{rows?.length || 0} accounts · {admins} admin{admins === 1 ? '' : 's'}. Admins can open this HQ; everyone else sees only their own dashboard.</Head>
      <article className="card">
        {!rows?.length ? <Empty title="No customers yet">Accounts appear here when someone signs up.</Empty> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Joined</th><th>Role</th><th className="act">Access</th></tr></thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td><Who name={u.full_name} email={u.email} role={u.role} sub={u.email} /></td>
                    <td className="muted">{u.phone || '—'}</td>
                    <td className="muted">{u.city || '—'}</td>
                    <td className="muted">{date(u.created_at)}</td>
                    <td><span className={`pill-tag ${u.role}`}>{u.role}</span></td>
                    <td className="act">
                      {u.role === 'admin'
                        ? <form action={setUserRole.bind(null, u.id, 'user')}><button className="btn sm ghost-dark">Remove admin</button></form>
                        : <form action={setUserRole.bind(null, u.id, 'admin')}><button className="btn sm ghost-dark">Make admin</button></form>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </>
  );
}
