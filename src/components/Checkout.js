'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trackPurchase } from '@/lib/track';
import { createClient } from '@/lib/supabase/client';
import { getCustomer } from '@/lib/supabase/customer';
import { inr } from '@/lib/format';
import { quote, SHIPPING_INR, INTERVAL_LABEL } from '@/lib/pricing';
import { useCart } from '@/lib/cart';
import { ADDRESS_FIELDS, isCompleteAddress, normalizeAddress, validateAddress } from '@/lib/address';

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load the payment window. Check your connection and try again.'));
    document.body.appendChild(s);
  });
}

const EMPTY = Object.fromEntries(ADDRESS_FIELDS.map((k) => [k, '']));

/**
 * Delivery details + Razorpay payment for a set of lines.
 * lines: [{ product, qty }]; mode 'once' (any number of lines) or 'subscribe' (exactly one line).
 * One-time orders need no account: a guest types an email with the address and the order is
 * attached to an account (found or created by that email) once it is paid. Subscriptions need a
 * signed-in customer (see ensureSignedIn()).
 */
export default function Checkout({ lines, mode = 'once', interval = 30, onBack, backLabel = '← Back', returnTo = '/' }) {
  const router = useRouter();
  const { clear } = useCart();
  const ref = useRef(null);
  const [addr, setAddr] = useState(EMPTY);
  const [email, setEmail] = useState('');
  const [guest, setGuest] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(true);
  const [fieldErr, setFieldErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);      // { code, discount, label } once applied
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponErr, setCouponErr] = useState('');

  // Prefill from the saved profile.
  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = createClient();
      const user = await getCustomer(supabase);
      if (!user) {
        if (mode === 'subscribe') { router.push('/signin?next=' + encodeURIComponent(returnTo)); return; }
        if (!active) return;
        setGuest(true); setEditing(true); setLoaded(true);
        setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
        return;
      }
      const { data: p } = await supabase.from('profiles').select('full_name, phone, address_line, city, pincode').eq('id', user.id).maybeSingle();
      const saved = normalizeAddress({ ...EMPTY, ...(p || {}) });
      if (!saved.full_name && user.user_metadata?.full_name) saved.full_name = user.user_metadata.full_name;
      if (!active) return;
      setAddr(saved);
      setEditing(!isCompleteAddress(saved));
      setLoaded(true);
      setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    })();
    return () => { active = false; };
  }, [router, returnTo, mode]);

  const quotes = lines.map((l) => ({ ...l, q: quote(l.product, { mode, qty: l.qty }) }));
  const subtotal = quotes.reduce((s, l) => s + (l.q?.subtotal || 0), 0);
  const mrpTotal = quotes.reduce((s, l) => s + (l.q ? l.q.mrp * l.qty : 0), 0);
  const discount = Math.min(coupon?.discount || 0, subtotal);
  const total = subtotal - discount + SHIPPING_INR;
  const subscribing = mode === 'subscribe';
  const perDelivery = subtotal + SHIPPING_INR;
  const every = (INTERVAL_LABEL[interval] || `Every ${interval} days`).toLowerCase();

  function orderBody() {
    return mode === 'subscribe'
      ? { product_id: lines[0].product.id, qty: lines[0].qty, mode: 'subscribe', interval_days: interval, address: normalizeAddress(addr), coupon: coupon?.code || '' }
      : { items: lines.map((l) => ({ product_id: l.product.id, qty: l.qty })), mode: 'once', address: normalizeAddress(addr), coupon: coupon?.code || '', email: email.trim() };
  }

  async function applyCoupon() {
    const c = code.trim().toUpperCase();
    if (!c || couponBusy) return;
    setCouponBusy(true); setCouponErr('');
    try {
      const res = await fetch('/api/coupon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...orderBody(), coupon: c }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'That code did not work.');
      setCoupon(data); setCode('');
    } catch (err) {
      setCoupon(null); setCouponErr(err.message);
    } finally {
      setCouponBusy(false);
    }
  }

  function setField(k, v) {
    setAddr((a) => ({ ...a, [k]: v }));
    if (fieldErr[k]) setFieldErr((f) => ({ ...f, [k]: undefined }));
  }

  async function pay(e) {
    e.preventDefault();
    if (busy || !lines.length) return;
    const errs = validateAddress(addr);
    if (guest && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Enter a valid email for your order confirmation.';
    if (Object.keys(errs).length) { setFieldErr(errs); setEditing(true); return; }
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/razorpay/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderBody()) });
      const data = await res.json();
      if (res.status === 401 && mode === 'subscribe') { router.push('/signin?next=' + encodeURIComponent(returnTo)); return; }
      if (!res.ok) {
        if (data.field === 'coupon') { setCoupon(null); setCouponErr(data.error); }
        else if (data.field) { setFieldErr({ [data.field]: data.error }); setEditing(true); }
        throw new Error(data.error || 'Could not start checkout.');
      }
      await loadRazorpay();
      // One-time: a Razorpay Order. Subscription: a Razorpay Subscription (autopay mandate) whose
      // first payment is today's delivery; Razorpay then debits each cycle on its own.
      const ref = data.subscription_id ? { subscription_id: data.subscription_id } : { amount: data.amount, currency: data.currency, order_id: data.order_id };
      const rzp = new window.Razorpay({
        key: data.key_id, ...ref,
        name: 'Transform', description: data.description, image: '/assets/logo.png',
        prefill: data.prefill, notes: data.notes, theme: { color: '#11089B' },
        modal: { ondismiss: () => { setBusy(false); setError('Payment cancelled. Your order is still here when you are ready.'); } },
        handler: async (resp) => {
          try {
            const v = await fetch('/api/razorpay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp) });
            const vd = await v.json();
            if (!v.ok || !vd.success) throw new Error(vd.error || 'Payment could not be verified.');
            trackPurchase({ orderId: vd.order_id, lines: quotes, subtotal: subtotal - discount, shipping: SHIPPING_INR, mode });
            if (mode === 'once') clear();
            if (mode === 'once') router.push(`/order/${vd.order_id}?t=${vd.token || ''}`);
            else router.push('/dashboard?paid=' + (vd.order_id || '') + (vd.subscription_id ? '&sub=' + vd.subscription_id : ''));
            router.refresh();
          } catch (err) {
            setBusy(false);
            setError(err.message + ' If money was deducted, email info@drinktransform.com with your payment ID ' + resp.razorpay_payment_id + '.');
          }
        },
      });
      rzp.on('payment.failed', (r) => { setBusy(false); setError(r?.error?.description || 'Payment failed. Please try another method.'); });
      rzp.open();
    } catch (err) {
      setBusy(false);
      setError(err.message);
    }
  }

  const field = (k, label, props = {}) => (
    <label className={fieldErr[k] ? 'bad' : ''}>
      {label}
      <input name={k} value={addr[k]} onChange={(e) => setField(k, e.target.value)} aria-invalid={fieldErr[k] ? 'true' : undefined} {...props} />
      {fieldErr[k] && <small>{fieldErr[k]}</small>}
    </label>
  );

  return (
    <form ref={ref} className="order checkout" noValidate aria-label="Delivery details" onSubmit={pay}>
      <p className="k">Checkout · step 2 of 2</p>
      <h2>Delivery details</h2>
      <p className="lead">{guest ? 'No account needed. Your confirmation and tracking link go to this email.' : 'Where should we send your order? We\u2019ll save this to your account for next time.'}</p>

      <div className="addr">
        {!loaded ? <p className="muted">Loading your saved address…</p> : editing ? (
          <>
            {guest && (
              <label className={fieldErr.email ? 'bad' : ''}>
                Email
                <input name="email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (fieldErr.email) setFieldErr((f) => ({ ...f, email: undefined })); }} autoComplete="email" inputMode="email" placeholder="you@example.com" aria-invalid={fieldErr.email ? 'true' : undefined} />
                {fieldErr.email && <small>{fieldErr.email}</small>}
              </label>
            )}
            <div className="row2">
              {field('full_name', 'Full name', { autoComplete: 'name', placeholder: 'Who receives the delivery' })}
              {field('phone', 'Mobile number', { autoComplete: 'tel', inputMode: 'tel', placeholder: '10-digit mobile', maxLength: 14 })}
            </div>
            {field('address_line', 'Address', { autoComplete: 'street-address', placeholder: 'House / flat, street, area, landmark' })}
            <div className="row2">
              {field('city', 'City', { autoComplete: 'address-level2', placeholder: 'City' })}
              {field('pincode', 'PIN code', { autoComplete: 'postal-code', inputMode: 'numeric', placeholder: '6 digits', maxLength: 6 })}
            </div>
          </>
        ) : (
          <div className="to">
            <div>
              <b>{addr.full_name}</b>
              {addr.address_line}, {addr.city} {addr.pincode}<br />
              <span className="muted">+91 {addr.phone}</span>
            </div>
            <button type="button" onClick={() => setEditing(true)}>Change</button>
          </div>
        )}
      </div>

      <div className="coupon-box">
        {coupon ? (
          <div className="coupon-on">
            <span><b>{coupon.code}</b> applied · {coupon.label}{mode === 'subscribe' ? ' on today\u2019s payment' : ''}</span>
            <button type="button" onClick={() => { setCoupon(null); setCouponErr(''); }}>Remove</button>
          </div>
        ) : (
          <div className="coupon">
            <label>Coupon code
              <input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); if (couponErr) setCouponErr(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }} placeholder="Have a code?" maxLength={24} autoComplete="off" spellCheck={false} />
            </label>
            <button type="button" onClick={applyCoupon} disabled={couponBusy || !code.trim()}>{couponBusy ? 'Checking…' : 'Apply'}</button>
          </div>
        )}
        {couponErr && <p className="coupon-err" role="alert">{couponErr}</p>}
      </div>

      <div className="summary">
        {quotes.map((l) => (
          <div key={l.product.id}><span>{l.product.name} × {l.qty}{mode === 'subscribe' ? ' · subscription' : ''}</span><b>{inr(l.q?.subtotal)}</b></div>
        ))}
        {mrpTotal > subtotal && <div className="muted"><span>MRP {inr(mrpTotal)} · you save</span><b>{inr(mrpTotal - subtotal)}</b></div>}
        {discount > 0 && <div className="disc"><span>Coupon {coupon.code}</span><b>−{inr(discount)}</b></div>}
        <div><span>Delivery</span><b>{SHIPPING_INR ? inr(SHIPPING_INR) : 'Free'}</b></div>
        <div className="total"><span>{subscribing ? 'First delivery · charged today' : 'Total'}</span><b>{inr(total)}</b></div>
        {subscribing && <div className="muted"><span>Then {every}, on autopay</span><b>{inr(perDelivery)}</b></div>}
        <small>Prices include GST.{subscribing ? ' Pause or cancel anytime from your account; nothing is charged after you cancel.' : ''}</small>
      </div>

      <button type="submit" className="btn lg" disabled={busy || !loaded || !lines.length}>
        {busy ? 'Opening secure checkout…' : subscribing ? `Subscribe · pay ${inr(total)} today` : `Pay ${inr(total)} securely`}
      </button>
      {error && <p className="note err" role="alert">{error}</p>}
      {onBack && <button type="button" className="back" onClick={onBack}>{backLabel}</button>}
      <p className="fine">{subscribing ? 'Secure autopay by Razorpay · UPI Autopay, cards' : 'Secure payments by Razorpay · UPI, cards, net banking, wallets'}</p>
    </form>
  );
}

/** Resolve to true when signed in; otherwise send the customer to sign in and come back to `returnTo`. */
export async function ensureSignedIn(router, returnTo) {
  const supabase = createClient();
  const user = await getCustomer(supabase);
  if (user) return true;
  router.push('/signin?next=' + encodeURIComponent(returnTo));
  return false;
}
