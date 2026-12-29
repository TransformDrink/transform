import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date, short } from '@/lib/format';
import { adminCancelSubscription } from '../actions';
import { Who, Empty, Head, tally } from '../ui';
import { expireStalePendingOrders } from '@/lib/orders';
import { SUB_STATUS_LABEL, intervalLabel } from '@/lib/subscriptions';

const FLOW = ['active', 'paused', 'halted', 'created', 'cancelled', 'completed', 'expired'];

export default async function Subscriptions({ searchParams }) {
  const { status = 'live', error } = await searchParams;
  const db = createAdminClient();
  await expireStalePendingOrders(db);
  const [{ data: rows, error: qErr }, { data: statuses }] = await Promise.all([
    (() => {
      let q = db.from('subscriptions').select('*, profiles(full_name, email, phone), products(name, pack_size)').order('created_at', { ascending: false });
      if (status === 'live') q = q.in('status', ['active', 'paused', 'halted']);
      else if (status !== 'all') q = q.eq('status', status);
      return q;
    })(),
    db.from('subscriptions').select('status'),
  ]);
  const counts = tally(statuses, 'status', FLOW);
  const live = (statuses || []).filter((s) => ['active', 'paused', 'halted'].includes(s.status)).length;
  const notReady = qErr?.code === '42703' || qErr?.code === '42P01';

  return (
    <>
      <Head title="Subscriptions">Autopay packs. Razorpay charges each cycle and the delivery is booked on its own; cancel here if a customer asks.</Head>
      {error && <p className="note err" role="alert">{error}</p>}
      {notReady && (
        <article className="card">
          <h2>One-time setup</h2>
          <p className="muted">Run <code>supabase/subscriptions.sql</code> in the Supabase SQL editor, then enable every <b>subscription.*</b> event on the Razorpay webhook. Subscriptions will show here after that.</p>
        </article>
      )}
      <article className="card">
        <div className="card-head">
          <h2>{status === 'live' ? 'Live' : status === 'all' ? 'All subscriptions' : SUB_STATUS_LABEL[status] || status}</h2>
          <nav className="filters" aria-label="Filter by status">
            <a href="?status=live" className={status === 'live' ? 'on' : ''}>Live <i>{live}</i></a>
            {FLOW.map((s) => <a key={s} href={`?status=${s}`} className={status === s ? 'on' : ''}>{SUB_STATUS_LABEL[s]} <i>{counts[s]}</i></a>)}
            <a href="?status=all" className={status === 'all' ? 'on' : ''}>All <i>{(statuses || []).length}</i></a>
          </nav>
        </div>
        {!rows?.length ? (
          <Empty title="No subscriptions here">{status === 'live' ? 'Live subscriptions appear once a customer completes an autopay checkout.' : 'Try another filter.'}</Empty>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Customer</th><th>Pack</th><th>Cycle</th><th className="num">Per delivery</th><th>Next charge</th><th>Razorpay</th><th className="act">Status</th></tr></thead>
              <tbody>
                {rows.map((s) => {
                  const perDelivery = Number(s.price_inr || 0) * (s.qty || 1) + Number(s.shipping_inr || 0);
                  const live = ['active', 'paused', 'halted', 'created'].includes(s.status);
                  return (
                    <tr key={s.id}>
                      <td>
                        <Who name={s.profiles?.full_name} email={s.profiles?.email} sub={s.profiles?.email} />
                        <div className="meta"><span className="id">#{short(s.id)}</span> · since {date(s.created_at)}</div>
                      </td>
                      <td>
                        <div className="items"><div>{(s.qty || 1)}× {s.products?.name || 'Pack'} · {s.products?.pack_size} cans</div></div>
                        <div className="meta">{intervalLabel(s.interval_days)}{s.coupon_code ? ` · ${s.coupon_code} on first delivery` : ''}</div>
                      </td>
                      <td>{s.paid_count || 0} paid</td>
                      <td className="num">{inr(perDelivery)}</td>
                      <td>{s.status === 'active' && s.next_delivery ? date(s.next_delivery) : <span className="muted">—</span>}</td>
                      <td>
                        {s.razorpay_subscription_id ? <span className="code" title={s.razorpay_status || ''}>{s.razorpay_subscription_id.replace(/^sub_/, '')}</span> : <span className="muted">—</span>}
                        {s.razorpay_status && s.razorpay_status !== s.status && <div className="meta">{s.razorpay_status}</div>}
                      </td>
                      <td className="act">
                        <div className="status">
                          <span className={`pill-tag ${s.status}`}>{SUB_STATUS_LABEL[s.status] || s.status}</span>
                          {live && <form action={adminCancelSubscription.bind(null, s.id)}><button className="btn sm ghost-dark" type="submit">Cancel</button></form>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </>
  );
}
