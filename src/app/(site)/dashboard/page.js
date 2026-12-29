import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import { signOut } from '@/app/auth/actions';
import { inr, date, short } from '@/lib/format';
import ProfileForm from './ProfileForm';
import { setSubscriptionStatus } from './actions';
import { INTERVAL_LABEL } from '@/lib/pricing';
import { SUB_STATUS_LABEL } from '@/lib/subscriptions';
import { formatAddress } from '@/lib/address';
import { createAdminClient } from '@/lib/supabase/admin';
import { expireStalePendingOrders } from '@/lib/orders';
import { syncShipments } from '@/lib/ithink';

export const metadata = { title: 'Your account | Transform' };

const STATUS = { pending: 'Pending', placed: 'Cash on delivery', paid: 'Paid', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded' };

export default async function Dashboard({ searchParams }) {
  const { paid, sub: paidSub, suberr } = await searchParams;
  const { supabase, user, profile } = await getSession();
  if (!user) redirect('/signin?next=/dashboard');
  // HQ accounts have no customer dashboard.
  if (profile?.role === 'admin') notFound();

  const admin = createAdminClient();
  await Promise.all([expireStalePendingOrders(admin), syncShipments(admin, { userId: user.id })]);
  const [{ data: orders }, { data: subs }] = await Promise.all([
    supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('subscriptions').select('*, products(name, pack_size, price_inr, sub_price_inr, sub_intervals)').eq('user_id', user.id).order('created_at', { ascending: false }),
  ]);

  const firstName = (profile?.full_name || '').split(' ')[0];
  const paidOrder = paid ? (orders || []).find((o) => o.id === paid) : null;

  return (
    <section className="dash">
      <header className="dash-head">
        <div>
          <span className="kick">Your account</span>
          <h1>Hi {firstName || 'there'}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <form action={signOut}><button className="btn ghost-dark" type="submit">Sign out</button></form>
      </header>

      {suberr && <div className="paid-banner">That change could not be made right now. Please try again in a minute or email info@drinktransform.com.</div>}
      {paid && (
        <div className="paid-banner">
          {paidSub ? <>Subscription started — your first delivery, order #{short(paid)}, is confirmed. The next one is charged automatically on autopay.</> : <>Payment received — order #{short(paid)} is confirmed.</>}
          {paidOrder?.shipping_address?.line ? <> Delivering to {paidOrder.shipping_address.name}, {formatAddress(paidOrder.shipping_address)}.</> : null}
          {paidOrder?.tracking_url ? <> <a href={paidOrder.tracking_url} target="_blank" rel="noopener">Track your shipment →</a></> : <> Your tracking link will appear below once the courier picks it up.</>}
        </div>
      )}
      <div className="dash-grid">
        <article className="card">
          <h2>Orders</h2>
          {!orders?.length ? (
            <p className="muted">No orders yet. <Link href="/product">Shop packs →</Link></p>
          ) : (
            <table className="tbl">
              <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Deliver to</th><th>Total</th><th>Status</th><th>Tracking</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{short(o.id)}</td>
                    <td>{date(o.created_at)}</td>
                    <td>{(o.items || []).map((i) => `${i.qty}× ${i.name}${i.mode === 'subscribe' ? ' (subscription)' : ''}`).join(', ') || '—'}</td>
                    <td className="muted">{o.shipping_address?.line ? formatAddress(o.shipping_address) : '—'}</td>
                    <td>{inr(o.total_inr)}</td>
                    <td><span className={`pill-tag ${o.status}`}>{STATUS[o.status] || o.status}</span></td>
                    <td>
                      {o.tracking_url ? <a href={o.tracking_url} target="_blank" rel="noopener">Track{o.courier ? ` · ${o.courier}` : ''} →</a>
                        : (o.status === 'paid' || o.status === 'placed') ? <span className="muted">Preparing shipment</span>
                        : <span className="muted">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>

        <article className="card">
          <h2>Subscription</h2>
          {!subs?.length ? (
            <p className="muted">No subscription yet. <Link href="/product">Subscribe to a pack</Link> and save 20% — it is delivered and charged automatically every cycle, and you can pause or cancel anytime.</p>
          ) : subs.map((s) => {
            const perDelivery = Number(s.price_inr ?? s.products?.sub_price_inr ?? 0) * (s.qty || 1) + Number(s.shipping_inr || 0);
            const live = ['active', 'paused', 'halted'].includes(s.status);
            return (
            <div key={s.id} className="sub-row">
              <div>
                <b>{s.products?.name || 'Pack'} · {s.products?.pack_size} cans{(s.qty || 1) > 1 ? ` × ${s.qty}` : ''}</b>
                <div className="muted">
                  {INTERVAL_LABEL[s.interval_days] || `Every ${s.interval_days} days`} · <span className={`pill-tag ${s.status}`}>{SUB_STATUS_LABEL[s.status] || s.status}</span>
                  {s.paid_count > 0 ? ` · ${s.paid_count} ${s.paid_count === 1 ? 'delivery' : 'deliveries'} so far` : ''}
                </div>
                {s.status === 'active' && s.next_delivery && <div className="muted">Next charge <b>{inr(perDelivery)}</b> on <b>{date(s.next_delivery)}</b>, then shipped the same day · autopay</div>}
                {s.status === 'paused' && <div className="muted">Paused — nothing is charged until you resume.</div>}
                {s.status === 'halted' && <div className="muted">The last autopay failed. Razorpay has emailed you a link to retry; the subscription continues once it goes through.</div>}
                {s.status === 'created' && <div className="muted">Waiting for the first payment. If you closed the payment window, start again from the product page.</div>}
                {s.status === 'cancelled' && <div className="muted">Cancelled — no further charges. Deliveries already paid for still ship.</div>}
              </div>
              <div className="actions">
                {s.status === 'active' && <form action={setSubscriptionStatus.bind(null, s.id, 'paused')}><button className="btn sm ghost-dark">Pause</button></form>}
                {s.status === 'paused' && <form action={setSubscriptionStatus.bind(null, s.id, 'active')}><button className="btn sm">Resume</button></form>}
                {(live || s.status === 'created') && <form action={setSubscriptionStatus.bind(null, s.id, 'cancelled')}><button className="btn sm ghost-dark">Cancel</button></form>}
              </div>
            </div>
            );
          })}
        </article>

        <article className="card">
          <h2>Profile & delivery address</h2>
          <ProfileForm profile={profile} email={user.email} />
        </article>
      </div>
    </section>
  );
}
