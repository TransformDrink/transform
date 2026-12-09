import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date, short } from '@/lib/format';
import { setOrderStatus } from '../actions';

const FLOW = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'];

export default async function Orders({ searchParams }) {
  const { status = 'all' } = await searchParams;
  const db = createAdminClient();
  let q = db.from('orders').select('*, profiles(full_name, email, phone)').order('created_at', { ascending: false });
  if (status !== 'all') q = q.eq('status', status);
  const { data: rows } = await q;

  return (
    <article className="card">
      <div className="card-head">
        <h2>Orders</h2>
        <nav className="filters">
          {['all', ...FLOW].map((s) => <a key={s} href={`?status=${s}`} className={status === s ? 'on' : ''}>{s}</a>)}
        </nav>
      </div>
      {!rows?.length ? <p className="muted">No orders yet. Orders will appear here once checkout is live.</p> : (
        <table className="tbl">
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>#{short(o.id)}</td>
                <td>{o.profiles?.full_name || '—'}<div className="muted">{o.profiles?.email}{o.profiles?.phone && <> · {o.profiles.phone}</>}</div></td>
                <td>{date(o.created_at)}</td>
                <td>{(o.items || []).map((i) => `${i.qty}× ${i.name}${i.mode === 'subscribe' ? ' (subscription)' : ''}`).join(', ') || '—'}</td>
                <td>{inr(o.total_inr)}</td>
                <td className="muted">{o.payment_ref || '—'}</td>
                <td><span className={`pill-tag ${o.status}`}>{o.status}</span></td>
                <td>
                  <form action={async (fd) => { 'use server'; await setOrderStatus(o.id, fd.get('status')); }} className="inline">
                    <select name="status" defaultValue={o.status}>{FLOW.map((s) => <option key={s}>{s}</option>)}</select>
                    <button className="btn sm ghost-dark">Update</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  );
}
