import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date, short } from '@/lib/format';
import { Avatar, Empty, Head, tally } from './ui';
import { expireStalePendingOrders } from '@/lib/orders';
import { syncShipments } from '@/lib/ithink';

const FLOW = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'];
const PAID = ['paid', 'packed', 'shipped', 'delivered'];
const DAY = 864e5;
/** ISO timestamp for `days` ago, read once per request. */
function since(days) { return new Date(Date.now() - days * DAY).toISOString(); }

export default async function AdminOverview() {
  const db = createAdminClient();
  await Promise.all([expireStalePendingOrders(db), syncShipments(db)]);
  const weekAgo = since(7);
  const [users, newUsers, orders, msgs, recentOrders, recentMsgs] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekAgo),
    db.from('orders').select('status, total_inr, created_at'),
    db.from('contact_messages').select('status'),
    db.from('orders').select('id, created_at, total_inr, status, profiles(full_name, email)').order('created_at', { ascending: false }).limit(6),
    db.from('contact_messages').select('id, name, email, subject, message, created_at, status').order('created_at', { ascending: false }).limit(4),
  ]);

  const all = orders.data || [];
  const byStatus = tally(all, 'status', FLOW);
  const paidOrders = all.filter((o) => PAID.includes(o.status));
  const revenue = paidOrders.reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const revenueWeek = paidOrders.filter((o) => o.created_at >= weekAgo).reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const msgCounts = tally(msgs.data || [], 'status', ['new', 'read', 'replied', 'archived']);
  const total = all.length || 1;

  return (
    <>
      <Head title="Overview">Live snapshot of customers, orders and the inbox.</Head>

      <div className="stats">
        <div className="stat">
          <b>{users.count ?? 0}</b><span>Customers</span>
          <small><em>+{newUsers.count ?? 0}</em> in the last 7 days</small>
        </div>
        <div className="stat">
          <b>{all.length}</b><span>Orders</span>
          <small><em>{byStatus.pending}</em> pending · <em>{byStatus.paid}</em> paid · <em>{byStatus.shipped}</em> shipped</small>
        </div>
        <div className="stat hi">
          <b>{inr(revenue)}</b><span>Revenue (paid)</span>
          <small><em>{inr(revenueWeek)}</em> this week · {paidOrders.length} paid order{paidOrders.length === 1 ? '' : 's'}</small>
        </div>
        <div className="stat">
          <b>{msgCounts.new}</b><span>New messages</span>
          <small><em>{msgCounts.read}</em> read · <em>{msgCounts.replied}</em> replied</small>
        </div>
      </div>

      <div className="adm-grid">
        <article className="card">
          <div className="card-head"><h2>Recent orders</h2><a className="more" href="/admin/orders" style={{ marginTop: 0 }}>All orders →</a></div>
          {!recentOrders.data?.length ? <Empty title="No orders yet">Orders show up here the moment a customer checks out.</Empty> : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th className="num">Total</th><th>Status</th></tr></thead>
                <tbody>
                  {recentOrders.data.map((o) => (
                    <tr key={o.id}>
                      <td><span className="id">#{short(o.id)}</span></td>
                      <td><div className="who"><Avatar name={o.profiles?.full_name} email={o.profiles?.email} /><div><b>{o.profiles?.full_name || o.profiles?.email || '—'}</b></div></div></td>
                      <td className="muted">{date(o.created_at)}</td>
                      <td className="num"><b>{inr(o.total_inr)}</b></td>
                      <td><span className={`pill-tag ${o.status}`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <div className="adm-col">
          <article className="card">
            <h2>Order pipeline</h2>
            <div className="pipe" aria-hidden="true">
              {FLOW.filter((s) => byStatus[s]).map((s) => <i key={s} className={`c-${s}`} style={{ width: `${(byStatus[s] / total) * 100}%` }} />)}
            </div>
            <div className="legend">
              {FLOW.map((s) => (
                <div key={s}><i className={`c-${s}`} /><span>{s}</span><b>{byStatus[s]}</b></div>
              ))}
            </div>
          </article>

          <article className="card mini">
            <div className="card-head"><h2>Inbox</h2><a className="more" href="/admin/messages" style={{ marginTop: 0 }}>Open →</a></div>
            {!recentMsgs.data?.length ? <Empty title="Inbox is empty">Contact-form messages land here.</Empty> : recentMsgs.data.map((m) => (
              <div key={m.id} className={`msg ${m.status}`}>
                <div className="msg-head"><Avatar name={m.name} email={m.email} /><b>{m.name}</b><span className="muted">{date(m.created_at)}</span><span className={`pill-tag ${m.status}`}>{m.status}</span></div>
                <p>{m.subject ? `${m.subject} — ` : ''}{m.message}</p>
              </div>
            ))}
          </article>
        </div>
      </div>
    </>
  );
}
