import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date, short } from '@/lib/format';

export default async function AdminOverview() {
  const db = createAdminClient();
  const [users, orders, newMsgs, revenue, recentOrders, recentMsgs] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('orders').select('*', { count: 'exact', head: true }),
    db.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    db.from('orders').select('total_inr').in('status', ['paid', 'packed', 'shipped', 'delivered']),
    db.from('orders').select('id, created_at, total_inr, status, profiles(full_name, email)').order('created_at', { ascending: false }).limit(5),
    db.from('contact_messages').select('id, name, subject, created_at, status').order('created_at', { ascending: false }).limit(5),
  ]);
  const total = (revenue.data || []).reduce((s, o) => s + Number(o.total_inr || 0), 0);

  return (
    <>
      <div className="stats">
        <div className="stat"><b>{users.count ?? 0}</b><span>Users</span></div>
        <div className="stat"><b>{orders.count ?? 0}</b><span>Orders</span></div>
        <div className="stat"><b>{inr(total)}</b><span>Revenue (paid)</span></div>
        <div className="stat"><b>{newMsgs.count ?? 0}</b><span>New messages</span></div>
      </div>
      <div className="dash-grid">
        <article className="card">
          <h2>Recent orders</h2>
          {!recentOrders.data?.length ? <p className="muted">No orders yet.</p> : (
            <table className="tbl"><tbody>
              {recentOrders.data.map((o) => (
                <tr key={o.id}><td>#{short(o.id)}</td><td>{o.profiles?.full_name || o.profiles?.email}</td><td>{date(o.created_at)}</td><td>{inr(o.total_inr)}</td><td><span className={`pill-tag ${o.status}`}>{o.status}</span></td></tr>
              ))}
            </tbody></table>
          )}
          <a className="more" href="/admin/orders">All orders →</a>
        </article>
        <article className="card">
          <h2>Recent messages</h2>
          {!recentMsgs.data?.length ? <p className="muted">Inbox is empty.</p> : (
            <table className="tbl"><tbody>
              {recentMsgs.data.map((m) => (
                <tr key={m.id}><td>{m.name}</td><td>{m.subject || '—'}</td><td>{date(m.created_at)}</td><td><span className={`pill-tag ${m.status}`}>{m.status}</span></td></tr>
              ))}
            </tbody></table>
          )}
          <a className="more" href="/admin/messages">Open inbox →</a>
        </article>
      </div>
    </>
  );
}
