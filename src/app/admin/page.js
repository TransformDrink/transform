import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date, short } from '@/lib/format';
import { Avatar, Empty, Head, tally } from './ui';
import { expireStalePendingOrders } from '@/lib/orders';
import { syncShipments } from '@/lib/ithink';

const FLOW = ['pending', 'placed', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'];
const PAID = ['placed', 'paid', 'packed', 'shipped', 'delivered'];
const DAY = 864e5;
const DAYS = 14;
/** ISO timestamp for `days` ago, read once per request. */
function since(days) { return new Date(Date.now() - days * DAY).toISOString(); }
function greeting(h) { return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }

const IC = {
  users: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="5.5" r="2.5" /><path d="M3 13.5c.6-2.6 2.4-4 5-4s4.4 1.4 5 4" /></svg>,
  orders: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 5h10l-1 8H4L3 5z" /><path d="M6 5V4a2 2 0 0 1 4 0v1" /></svg>,
  rupee: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 3h8M4 6.5h8M4 3h2.5a3 3 0 0 1 0 6H4l5 4" /></svg>,
  mail: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2v-7z" /></svg>,
  box: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 6.5 8 3l6 3.5v6L8 14l-6-3.5z" /><path d="M8 7.5v6M2 6.5l6 3.5 6-3.5" /></svg>,
  truck: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1.5 4h8v7h-8zM9.5 7h3l2 2v2h-5z" /><circle cx="4" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /></svg>,
  warn: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 2.5 14 13H2z" /><path d="M8 6.5v3M8 11.3v.2" /></svg>,
  clock: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.5" /></svg>,
};

export default async function AdminOverview() {
  const db = createAdminClient();
  await Promise.all([expireStalePendingOrders(db), syncShipments(db)]);
  const weekAgo = since(7), prevWeek = since(14);
  const [users, newUsers, orders, msgs, enq, recentOrders, recentMsgs] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekAgo),
    db.from('orders').select('status, total_inr, created_at, awb, shipment_status, user_id'),
    db.from('contact_messages').select('status'),
    db.from('distributor_enquiries').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    db.from('orders').select('id, created_at, total_inr, status, items, email, shipping_address, profiles(full_name, email)').order('created_at', { ascending: false }).limit(6),
    db.from('contact_messages').select('id, name, email, subject, message, created_at, status').order('created_at', { ascending: false }).limit(4),
  ]);

  const all = orders.data || [];
  const byStatus = tally(all, 'status', FLOW);
  const paidOrders = all.filter((o) => PAID.includes(o.status));
  const revenue = paidOrders.reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const revenueWeek = paidOrders.filter((o) => o.created_at >= weekAgo).reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const revenuePrev = paidOrders.filter((o) => o.created_at >= prevWeek && o.created_at < weekAgo).reduce((s, o) => s + Number(o.total_inr || 0), 0);
  const ordersWeek = all.filter((o) => o.created_at >= weekAgo).length;
  const msgCounts = tally(msgs.data || [], 'status', ['new', 'read', 'replied', 'archived']);
  const total = all.length || 1;
  const toPack = all.filter((o) => o.status === 'paid' || o.status === 'placed').length;
  const inTransit = byStatus.packed + byStatus.shipped;
  const bookingFailed = all.filter((o) => PAID.includes(o.status) && !o.awb && o.shipment_status === 'failed').length;
  const pct = revenuePrev ? Math.round(((revenueWeek - revenuePrev) / revenuePrev) * 100) : null;

  // Last 14 days of paid revenue, oldest first, for the chart and the hero sparkline.
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today.getTime() - (DAYS - 1 - i) * DAY);
    const key = d.toISOString().slice(0, 10);
    const rows = paidOrders.filter((o) => o.created_at.slice(0, 10) === key);
    return { key, label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), amount: rows.reduce((s, o) => s + Number(o.total_inr || 0), 0), n: rows.length };
  });
  const peak = Math.max(1, ...days.map((d) => d.amount));
  const sum14 = days.reduce((s, d) => s + d.amount, 0);
  const n14 = days.reduce((s, d) => s + d.n, 0);
  const now = new Date();
  const hourIST = (now.getUTCHours() + 5.5) % 24;

  return (
    <>
      <Head
        kick={now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        title={`${greeting(hourIST)}`}
        aside={<a className="btn ghost-dark" href="/" target="_blank" rel="noopener">View site ↗</a>}
      >
        Live snapshot of customers, orders and the inbox.
      </Head>

      <div className="stats">
        <div className="stat hero">
          <div className="top"><span className="ic">{IC.rupee}</span>{pct != null && <span className="delta">{pct >= 0 ? '▲' : '▼'} {Math.abs(pct)}% vs last week</span>}</div>
          <b>{inr(revenue)}</b>
          <span className="lbl">Revenue (paid)</span>
          <small><em>{inr(revenueWeek)}</em> this week · {paidOrders.length} paid order{paidOrders.length === 1 ? '' : 's'}</small>
          <div className="spark" aria-hidden="true">{days.slice(-10).map((d) => <i key={d.key} className={d.amount ? 'on' : ''} style={{ height: `${Math.max(8, (d.amount / peak) * 100)}%` }} />)}</div>
        </div>
        <div className="stat t-amber">
          <div className="top"><span className="ic">{IC.orders}</span><span className={`delta ${ordersWeek ? '' : 'flat'}`}>{ordersWeek ? `+${ordersWeek} this week` : 'quiet week'}</span></div>
          <b>{all.length}</b>
          <span className="lbl">Orders</span>
          <small><em>{toPack}</em> to pack · <em>{inTransit}</em> in transit · <em>{byStatus.delivered}</em> delivered</small>
        </div>
        <div className="stat">
          <div className="top"><span className="ic">{IC.users}</span><span className={`delta ${newUsers.count ? '' : 'flat'}`}>{newUsers.count ? `+${newUsers.count} this week` : 'no new sign-ups'}</span></div>
          <b>{users.count ?? 0}</b>
          <span className="lbl">Customers</span>
          <small><em>{new Set(paidOrders.map((o) => o.user_id)).size}</em> have bought at least once</small>
        </div>
        <div className="stat t-violet">
          <div className="top"><span className="ic">{IC.mail}</span><span className={`delta ${msgCounts.new ? '' : 'flat'}`}>{msgCounts.new ? `${msgCounts.new} unread` : 'all caught up'}</span></div>
          <b>{msgCounts.new}</b>
          <span className="lbl">New messages</span>
          <small><em>{msgCounts.read}</em> read · <em>{msgCounts.replied}</em> replied · <em>{enq.count || 0}</em> distributor enquir{(enq.count || 0) === 1 ? 'y' : 'ies'}</small>
        </div>
      </div>

      <div className="adm-grid">
        <article className="card">
          <div className="card-head"><h2>Sales <span className="sub">last {DAYS} days</span></h2></div>
          <div className="chart-kpis">
            <div><b>{inr(sum14)}</b><span>Revenue</span></div>
            <div><b>{n14}</b><span>Paid orders</span></div>
            <div><b>{n14 ? inr(Math.round(sum14 / n14)) : '—'}</b><span>Avg order</span></div>
          </div>
          <div className="chart" role="img" aria-label={`Daily revenue for the last ${DAYS} days`}>
            {days.map((d) => <div key={d.key} className={`bar ${d.amount ? 'on' : ''}`} style={{ height: `${Math.max(3, (d.amount / peak) * 100)}%` }} data-tip={`${d.label} · ${inr(d.amount)} · ${d.n} order${d.n === 1 ? '' : 's'}`} />)}
          </div>
          <div className="chart-x"><span>{days[0].label}</span><span>{days[Math.floor(DAYS / 2)].label}</span><span>Today</span></div>
        </article>

        <article className="card">
          <h2>Needs attention</h2>
          <div className="todo">
            <a href="/admin/orders?status=paid" className={toPack ? '' : 'zero'}><span className="ic">{IC.box}</span>Orders to pack<b>{toPack}</b></a>
            <a href="/admin/orders?status=shipped" className={inTransit ? '' : 'zero'}><span className="ic">{IC.truck}</span>In transit<b>{inTransit}</b></a>
            <a href="/admin/orders?status=paid" className={bookingFailed ? 'warn' : 'zero'}><span className="ic">{IC.warn}</span>Courier booking failed<b>{bookingFailed}</b></a>
            <a href="/admin/orders?status=pending" className={byStatus.pending ? '' : 'zero'}><span className="ic">{IC.clock}</span>Awaiting payment<b>{byStatus.pending}</b></a>
            <a href="/admin/messages" className={msgCounts.new ? '' : 'zero'}><span className="ic">{IC.mail}</span>Unread messages<b>{msgCounts.new}</b></a>
            <a href="/admin/distributors" className={enq.count ? '' : 'zero'}><span className="ic">{IC.users}</span>New distributor enquiries<b>{enq.count || 0}</b></a>
          </div>
        </article>
      </div>

      <div className="adm-grid top">
        <article className="card">
          <div className="card-head"><h2>Recent orders</h2><a className="more" href="/admin/orders" style={{ marginTop: 0 }}>All orders →</a></div>
          {!recentOrders.data?.length ? <Empty title="No orders yet">Orders show up here the moment a customer checks out.</Empty> : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Date</th><th className="num">Total</th><th>Status</th></tr></thead>
                <tbody>
                  {recentOrders.data.map((o) => (
                    <tr key={o.id}>
                      <td><span className="id">#{short(o.id)}</span></td>
                      <td><div className="who"><Avatar name={o.profiles?.full_name || o.shipping_address?.name} email={o.profiles?.email || o.email} /><div><b>{o.profiles?.full_name || o.shipping_address?.name || o.profiles?.email || o.email || '—'}</b></div></div></td>
                      <td className="muted">{(o.items || []).map((i) => `${i.qty}× ${i.name}`).join(', ') || '—'}</td>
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
                <p>{m.subject ? `${m.subject} — ` : ''}{String(m.message || '').replace(/\s+/g, ' ').trim()}</p>
              </div>
            ))}
          </article>
        </div>
      </div>
    </>
  );
}
