import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';
import { signOut } from '@/app/auth/actions';
import { inr, date, short } from '@/lib/format';
import ProfileForm from './ProfileForm';
import { setSubscriptionStatus } from './actions';

export const metadata = { title: 'Your account | Transform' };

const STATUS = { pending: 'Pending', paid: 'Paid', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded' };

export default async function Dashboard() {
  const { supabase, user, profile } = await getSession();
  if (!user) redirect('/signin?next=/dashboard');

  const [{ data: orders }, { data: subs }] = await Promise.all([
    supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    supabase.from('subscriptions').select('*, products(name, pack_size, price_inr)').eq('user_id', user.id).order('created_at', { ascending: false }),
  ]);

  const firstName = (profile?.full_name || '').split(' ')[0];

  return (
    <section className="dash">
      <header className="dash-head">
        <div>
          <span className="kick">Your account</span>
          <h1>Hi {firstName || 'there'}</h1>
          <p className="muted">{user.email}{profile?.role === 'admin' && <> · <a href="/admin">Admin dashboard →</a></>}</p>
        </div>
        <form action={signOut}><button className="btn ghost-dark" type="submit">Sign out</button></form>
      </header>

      <div className="dash-grid">
        <article className="card">
          <h2>Orders</h2>
          {!orders?.length ? (
            <p className="muted">No orders yet. <a href="/#buy">Shop packs →</a></p>
          ) : (
            <table className="tbl">
              <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{short(o.id)}</td>
                    <td>{date(o.created_at)}</td>
                    <td>{(o.items || []).map((i) => `${i.qty}× ${i.name}`).join(', ') || '—'}</td>
                    <td>{inr(o.total_inr)}</td>
                    <td><span className={`pill-tag ${o.status}`}>{STATUS[o.status] || o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>

        <article className="card">
          <h2>Subscription</h2>
          {!subs?.length ? (
            <p className="muted">No active subscription. Monthly packs are coming soon — you'll be able to start one here.</p>
          ) : subs.map((s) => (
            <div key={s.id} className="sub-row">
              <div>
                <b>{s.products?.name || 'Pack'} · {s.products?.pack_size} cans</b>
                <div className="muted">Every {s.interval_days} days · next delivery {date(s.next_delivery)} · <span className={`pill-tag ${s.status}`}>{s.status}</span></div>
              </div>
              <div className="actions">
                {s.status === 'active' && <form action={setSubscriptionStatus.bind(null, s.id, 'paused')}><button className="btn sm ghost-dark">Pause</button></form>}
                {s.status === 'paused' && <form action={setSubscriptionStatus.bind(null, s.id, 'active')}><button className="btn sm">Resume</button></form>}
                {s.status !== 'cancelled' && <form action={setSubscriptionStatus.bind(null, s.id, 'cancelled')}><button className="btn sm ghost-dark">Cancel</button></form>}
              </div>
            </div>
          ))}
        </article>

        <article className="card">
          <h2>Profile & delivery address</h2>
          <ProfileForm profile={profile} email={user.email} />
        </article>
      </div>
    </section>
  );
}
