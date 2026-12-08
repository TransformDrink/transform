import { createAdminClient } from '@/lib/supabase/admin';
import { date } from '@/lib/format';
import { setUserRole } from '../actions';

export default async function Users() {
  const db = createAdminClient();
  const { data: rows } = await db.from('profiles').select('*').order('created_at', { ascending: false });
  return (
    <article className="card">
      <h2>Users</h2>
      {!rows?.length ? <p className="muted">No users yet.</p> : (
        <table className="tbl">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Joined</th><th>Role</th><th /></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>{u.full_name || '—'}</td>
                <td>{u.email}</td>
                <td>{u.phone || '—'}</td>
                <td>{u.city || '—'}</td>
                <td>{date(u.created_at)}</td>
                <td><span className={`pill-tag ${u.role}`}>{u.role}</span></td>
                <td>
                  {u.role === 'admin'
                    ? <form action={setUserRole.bind(null, u.id, 'user')}><button className="btn sm ghost-dark">Remove admin</button></form>
                    : <form action={setUserRole.bind(null, u.id, 'admin')}><button className="btn sm ghost-dark">Make admin</button></form>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  );
}
