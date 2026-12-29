import { createAdminClient } from '@/lib/supabase/admin';
import { inr, date } from '@/lib/format';
import { couponLabel } from '@/lib/coupons';
import { saveCoupon, setCouponActive, deleteCoupon } from '../actions';
import { Head, Empty } from '../ui';

const APPLIES = { all: 'All orders', once: 'One-time only', subscribe: 'Subscriptions only' };

function state(c) {
  if (!c.active) return ['paused', 'Paused'];
  if (c.expires_at && new Date(c.expires_at) < new Date()) return ['expired', 'Expired'];
  if (c.max_uses != null && c.used_count >= c.max_uses) return ['used', 'Used up'];
  return ['live', 'Live'];
}

export default async function Coupons({ searchParams }) {
  const { error: errMsg } = await searchParams;
  const db = createAdminClient();
  const { data: rows, error } = await db.from('coupons').select('*').order('created_at', { ascending: false });
  const missing = error?.code === '42P01';

  return (
    <>
      <Head kick="Store" title="Coupons">
        Discount codes customers type at checkout. Percent codes can be capped; a minimum order keeps small carts out. Subscription codes discount the first payment.
      </Head>

      {missing && (
        <article className="card">
          <Empty title="Coupons are not set up yet">Run <code>supabase/coupons.sql</code> in the Supabase SQL Editor once, then reload this page.</Empty>
        </article>
      )}

      <article className="card">
        <div className="card-head"><h2>New code</h2></div>
        <form action={saveCoupon} className="frm">
          <label>Code<input name="code" required minLength={3} maxLength={24} placeholder="SAVE10" style={{ textTransform: 'uppercase' }} /></label>
          <label>Type
            <select name="kind" defaultValue="percent"><option value="percent">Percent off</option><option value="flat">Flat ₹ off</option></select>
          </label>
          <label>Discount<input name="value" type="number" min="1" step="1" required placeholder="10" /></label>
          <label>Min order ₹<input name="min_order_inr" type="number" min="0" step="1" placeholder="0" /></label>
          <label>Max discount ₹<input name="max_discount_inr" type="number" min="0" step="1" placeholder="no cap (percent only)" /></label>
          <label>Applies to
            <select name="applies_to" defaultValue="all">{Object.entries(APPLIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <label>Total uses<input name="max_uses" type="number" min="1" step="1" placeholder="unlimited" /></label>
          <label>Uses per customer<input name="per_user_limit" type="number" min="1" step="1" placeholder="unlimited" /></label>
          <label>Expires on<input name="expires_at" type="date" /></label>
          <label className="wide">Note (internal)<input name="note" placeholder="Instagram launch week" /></label>
          <label className="chk"><input name="active" type="checkbox" defaultChecked /> Active</label>
          <button className="btn">Create code</button>
          {errMsg && <p className="err">{errMsg}</p>}
        </form>
      </article>

      <article className="card">
        <div className="card-head"><h2>All codes</h2><span className="sub">{rows?.length || 0} total</span></div>
        {!rows?.length ? <Empty title="No codes yet">Create one above and share it with customers.</Empty> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Code</th><th>Discount</th><th>Conditions</th><th>Applies to</th><th className="num">Used</th><th>Expires</th><th>Status</th><th className="act">Update</th></tr></thead>
              <tbody>
                {rows.map((c) => {
                  const [cls, label] = state(c);
                  return (
                    <tr key={c.id}>
                      <td><span className="code">{c.code}</span>{c.note && <span className="muted" style={{ display: 'block', fontSize: 12, marginTop: 4 }}>{c.note}</span>}</td>
                      <td><b>{couponLabel(c)}</b>{c.kind === 'percent' && c.max_discount_inr != null && <span className="muted" style={{ display: 'block', fontSize: 12 }}>up to {inr(c.max_discount_inr)}</span>}</td>
                      <td className="muted">{Number(c.min_order_inr) > 0 ? `Min order ${inr(c.min_order_inr)}` : 'No minimum'}{c.per_user_limit != null && ` · ${c.per_user_limit}× per customer`}</td>
                      <td className="muted">{APPLIES[c.applies_to] || c.applies_to}</td>
                      <td className="num"><b>{c.used_count}</b>{c.max_uses != null && <span className="muted"> / {c.max_uses}</span>}</td>
                      <td className="muted">{c.expires_at ? date(c.expires_at) : 'Never'}</td>
                      <td><span className={`pill-tag ${cls === 'live' ? 'paid' : cls === 'paused' ? 'read' : 'cancelled'}`}>{label}</span></td>
                      <td className="act">
                        <div className="inline">
                          <form action={setCouponActive.bind(null, c.id, !c.active)}><button className="btn sm ghost-dark">{c.active ? 'Pause' : 'Resume'}</button></form>
                          <form action={deleteCoupon.bind(null, c.id)}><button className="btn sm ghost-dark danger">Delete</button></form>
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
