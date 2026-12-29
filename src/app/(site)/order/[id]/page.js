import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { getSession } from '@/lib/supabase/server';
import { checkThankYouToken } from '@/lib/checkout';
import { inr, date } from '@/lib/format';

export const metadata = { title: 'Order confirmed | Transform', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const short = (id) => String(id || '').slice(0, 8).toUpperCase();
const STATUS = { pending: 'Awaiting payment', placed: 'Order placed · cash on delivery', paid: 'Confirmed', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded' };

/**
 * Thank-you page after a one-time order. Guests reach it with the token /verify returned
 * (?t=…), signed-in customers by owning the order, HQ by being admin.
 */
export default async function OrderPage({ params, searchParams }) {
  const { id } = await params;
  const { t } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createAdminClient();
  const { data: o } = await db.from('orders').select('*').eq('id', id).maybeSingle();
  if (!o) notFound();
  const { user, profile } = await getSession();
  const owner = user && (o.user_id === user.id || profile?.role === 'admin');
  if (!owner && !checkThankYouToken(id, t)) notFound();

  const a = o.shipping_address || {};
  const paid = o.status !== 'pending' && o.status !== 'cancelled';
  const cod = o.status === 'placed';
  let codFee = 0;
  try { codFee = Number(JSON.parse(o.notes || '{}').cod_fee_inr || 0); } catch { codFee = 0; }
  const email = o.email || null;
  return (
    <main className="thanks-page">
      <section className="wrap">
        <div className="thanks">
          <div className="thanks-head">
            <span className="k">{cod ? 'Order placed · cash on delivery' : paid ? 'Order confirmed' : STATUS[o.status] || o.status}</span>
            <h1>{paid ? 'Thanks, your Transform is on its way.' : 'We have your order.'}</h1>
            <p className="lead">Order #{short(o.id)} · {date(o.created_at)}{email ? <> · confirmation to <b>{email}</b></> : null}</p>
          </div>
          <div className="thanks-grid">
            <div className="card">
              <h2>What you ordered</h2>
              <ul className="thanks-items">
                {(o.items || []).map((i, k) => <li key={k}><span>{i.qty}× {i.name}</span><b>{inr(Number(i.price_inr) * Number(i.qty))}</b></li>)}
              </ul>
              <div className="thanks-sum">
                {Number(o.discount_inr) > 0 && <div><span>Coupon {o.coupon_code}</span><b>−{inr(o.discount_inr)}</b></div>}
                <div><span>Delivery</span><b>{Number(o.shipping_inr) > 0 ? inr(o.shipping_inr) : 'Free'}</b></div>
                {codFee > 0 && <div><span>Cash on delivery fee</span><b>{inr(codFee)}</b></div>}
                <div className="total"><span>{cod ? 'Pay on delivery' : 'Paid'}</span><b>{inr(o.total_inr)}</b></div>
              </div>
            </div>
            <div className="card">
              <h2>Delivery</h2>
              {a.line ? (
                <p className="thanks-addr"><b>{a.name}</b><br />{a.line}, {a.city}{a.state ? `, ${a.state}` : ''} {a.pincode}<br />{a.phone && <span className="muted">+91 {a.phone}</span>}</p>
              ) : <p className="muted">Address is being confirmed.</p>}
              {o.tracking_url ? (
                <a className="btn" href={o.tracking_url} target="_blank" rel="noopener">Track shipment{o.awb ? ` · ${o.awb}` : ''}</a>
              ) : (
                <p className="muted small">Your tracking link appears here, and in your account, once the courier picks the parcel up (usually within a working day).</p>
              )}
            </div>
          </div>
          <div className="thanks-foot">
            {user ? (
              <p>See every order and its tracking in <Link href="/dashboard">your account</Link>.</p>
            ) : email ? (
              <p>Bookmark this page to come back to it. To see all your orders, <Link href={`/signin?email=${encodeURIComponent(email)}`}>sign in with {email}</Link>: use <i>Forgot password</i> the first time to set one.</p>
            ) : (
              <p>Bookmark this page to come back to it. Questions? Email <a href="mailto:info@drinktransform.com">info@drinktransform.com</a> with order #{short(o.id)}.</p>
            )}
            <Link className="btn ghost" href="/product">Order again</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
