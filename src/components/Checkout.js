'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { trackPurchase } from '@/lib/track';
import { createClient } from '@/lib/supabase/client';
import { inr } from '@/lib/format';
import { quote, SHIPPING_INR } from '@/lib/pricing';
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
 * The caller shows this only once the customer is signed in (see ensureSignedIn()).
 */
export default function Checkout({ lines, mode = 'once', interval = 30, onBack, backLabel = '← Back', returnTo = '/' }) {
  const router = useRouter();
  const { clear } = useCart();
  const ref = useRef(null);
  const [addr, setAddr] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(true);
  const [fieldErr, setFieldErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Prefill from the saved profile.
  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/signin?next=' + encodeURIComponent(returnTo)); return; }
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
  }, [router, returnTo]);

  const quotes = lines.map((l) => ({ ...l, q: quote(l.product, { mode, qty: l.qty }) }));
  const subtotal = quotes.reduce((s, l) => s + (l.q?.subtotal || 0), 0);
  const mrpTotal = quotes.reduce((s, l) => s + (l.q ? l.q.mrp * l.qty : 0), 0);
  const total = subtotal + SHIPPING_INR;

  function setField(k, v) {
    setAddr((a) => ({ ...a, [k]: v }));
    if (fieldErr[k]) setFieldErr((f) => ({ ...f, [k]: undefined }));
  }

  async function pay(e) {
    e.preventDefault();
    if (busy || !lines.length) return;
    const errs = validateAddress(addr);
    if (Object.keys(errs).length) { setFieldErr(errs); setEditing(true); return; }
    setError('');
    setBusy(true);
    try {
      const body = mode === 'subscribe'
        ? { product_id: lines[0].product.id, qty: lines[0].qty, mode: 'subscribe', interval_days: interval, address: normalizeAddress(addr) }
        : { items: lines.map((l) => ({ product_id: l.product.id, qty: l.qty })), mode: 'once', address: normalizeAddress(addr) };
      const res = await fetch('/api/razorpay/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.status === 401) { router.push('/signin?next=' + encodeURIComponent(returnTo)); return; }
      if (!res.ok) {
        if (data.field) { setFieldErr({ [data.field]: data.error }); setEditing(true); }
        throw new Error(data.error || 'Could not start checkout.');
      }
      await loadRazorpay();
      const rzp = new window.Razorpay({
        key: data.key_id, amount: data.amount, currency: data.currency, order_id: data.order_id,
        name: 'Transform', description: data.description, image: '/assets/logo.png',
        prefill: data.prefill, notes: data.notes, theme: { color: '#11089B' },
        modal: { ondismiss: () => { setBusy(false); setError('Payment cancelled. Your order is still here when you are ready.'); } },
        handler: async (resp) => {
          try {
            const v = await fetch('/api/razorpay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp) });
            const vd = await v.json();
            if (!v.ok || !vd.success) throw new Error(vd.error || 'Payment could not be verified.');
            trackPurchase({ orderId: vd.order_id, lines: quotes, subtotal, shipping: SHIPPING_INR, mode });
            if (mode === 'once') clear();
            router.push('/dashboard?paid=' + vd.order_id);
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
      <p className="lead">Where should we send your order? We&apos;ll save this to your account for next time.</p>

      <div className="addr">
        {!loaded ? <p className="muted">Loading your saved address…</p> : editing ? (
          <>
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

      <div className="summary">
        {quotes.map((l) => (
          <div key={l.product.id}><span>{l.product.name} × {l.qty}{mode === 'subscribe' ? ' · subscription' : ''}</span><b>{inr(l.q?.subtotal)}</b></div>
        ))}
        {mrpTotal > subtotal && <div className="muted"><span>MRP {inr(mrpTotal)} · you save</span><b>{inr(mrpTotal - subtotal)}</b></div>}
        <div><span>Delivery</span><b>{SHIPPING_INR ? inr(SHIPPING_INR) : 'Free'}</b></div>
        <div className="total"><span>{mode === 'subscribe' ? 'Charged today & each delivery' : 'Total'}</span><b>{inr(total)}</b></div>
        <small>Prices include GST.</small>
      </div>

      <button type="submit" className="btn lg" disabled={busy || !loaded || !lines.length}>
        {busy ? 'Opening secure checkout…' : `Pay ${inr(total)} securely`}
      </button>
      {error && <p className="note err" role="alert">{error}</p>}
      {onBack && <button type="button" className="back" onClick={onBack}>{backLabel}</button>}
      <p className="fine">Secure payments by Razorpay · UPI, cards, net banking, wallets</p>
    </form>
  );
}

/** Resolve to true when signed in; otherwise send the customer to sign in and come back to `returnTo`. */
export async function ensureSignedIn(router, returnTo) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) return true;
  router.push('/signin?next=' + encodeURIComponent(returnTo));
  return false;
}
