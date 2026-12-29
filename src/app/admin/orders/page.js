import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date, short } from '@/lib/format';
import { setOrderStatus, createShipment } from '../actions';
import { Who, Empty, Head, tally } from '../ui';
import { expireStalePendingOrders } from '@/lib/orders';
import { syncShipments } from '@/lib/ithink';

const FLOW = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded'];

export default async function Orders({ searchParams }) {
  const { status = 'all' } = await searchParams;
  const db = createAdminClient();
  await Promise.all([expireStalePendingOrders(db), syncShipments(db)]);
  const [{ data: rows }, { data: statuses }] = await Promise.all([
    (() => {
      let q = db.from('orders').select('*, profiles(full_name, email, phone)').order('created_at', { ascending: false });
      if (status !== 'all') q = q.eq('status', status);
      return q;
    })(),
    db.from('orders').select('status'),
  ]);
  const counts = tally(statuses, 'status', FLOW);
  const totalAll = (statuses || []).length;

  return (
    <>
      <Head title="Orders">Every checkout, newest first. Move an order along the pipeline as you pack and ship it.</Head>
      <article className="card">
        <div className="card-head">
          <h2>{status === 'all' ? 'All orders' : status}</h2>
          <nav className="filters" aria-label="Filter by status">
            <a href="?status=all" className={status === 'all' ? 'on' : ''}>All <i>{totalAll}</i></a>
            {FLOW.map((s) => <a key={s} href={`?status=${s}`} className={status === s ? 'on' : ''}>{s} <i>{counts[s]}</i></a>)}
          </nav>
        </div>
        {!rows?.length ? (
          <Empty title={status === 'all' ? 'No orders yet' : `No ${status} orders`}>
            {status === 'all' ? 'Orders appear here as soon as a customer completes checkout.' : 'Try another status filter.'}
          </Empty>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Ship to</th><th className="num">Total</th><th>Payment</th><th>Shipment</th><th>Status</th><th className="act">Update</th></tr></thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td><span className="id">#{short(o.id)}</span></td>
                    <td><Who name={o.profiles?.full_name} email={o.profiles?.email} sub={[o.profiles?.email, o.profiles?.phone].filter(Boolean).join(' · ')} /></td>
                    <td className="muted">{date(o.created_at)}</td>
                    <td>
                      <div className="items">
                        {(o.items || []).length ? (o.items || []).map((i, k) => (
                          <div key={k}>{i.qty}× {i.name}{i.mode === 'subscribe' && <span className="muted"> · subscription</span>}</div>
                        )) : '—'}
                      </div>
                    </td>
                    <td>
                      {o.shipping_address?.line ? (
                        <div className="ship">
                          <b>{o.shipping_address.name}</b>
                          <span>{o.shipping_address.line}</span>
                          <span>{o.shipping_address.city} {o.shipping_address.pincode}</span>
                          {o.shipping_address.phone && <span className="muted">+91 {o.shipping_address.phone}</span>}
                        </div>
                      ) : <span className="muted">No address</span>}
                    </td>
                    <td className="num"><b>{inr(o.total_inr)}</b>{o.coupon_code && <span className="muted" style={{ display: 'block', fontSize: 12 }}>{o.coupon_code} −{inr(o.discount_inr)}</span>}</td>
                    <td>{o.payment_ref ? <span className="id">{o.payment_ref}</span> : <span className="muted">—</span>}</td>
                    <td>
                      {o.awb ? (
                        <div className="ship">
                          <b>{o.courier || 'Courier'}</b>
                          <span className="id">{o.awb}</span>
                          {o.tracking_url && <a href={o.tracking_url} target="_blank" rel="noopener">Track ↗</a>}
                        </div>
                      ) : ['pending', 'cancelled', 'refunded'].includes(o.status) ? <span className="muted">—</span> : (
                        <div className="ship">
                          {o.shipment_error && <span className="muted" title={o.shipment_error}>Booking failed: {o.shipment_error.slice(0, 60)}{o.shipment_error.length > 60 ? '…' : ''}</span>}
                          <form action={createShipment.bind(null, o.id)}><button className="btn sm ghost-dark">{o.shipment_error ? 'Retry booking' : 'Book courier'}</button></form>
                        </div>
                      )}
                    </td>
                    <td><span className={`pill-tag ${o.status}`}>{o.status}</span></td>
                    <td className="act">
                      <form action={async (fd) => { 'use server'; await setOrderStatus(o.id, fd.get('status')); }} className="inline">
                        <select name="status" defaultValue={o.status} aria-label="New status">{FLOW.map((s) => <option key={s}>{s}</option>)}</select>
                        <button className="btn sm ghost-dark">Save</button>
                      </form>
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
