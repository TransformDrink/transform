'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { inr } from '@/lib/format';
import { quote, INTERVAL_LABEL, MRP_PER_CAN } from '@/lib/pricing';
import { ADDRESS_FIELDS, isCompleteAddress, normalizeAddress, validateAddress } from '@/lib/address';

function loadCheckout() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load the payment window. Check your connection and try again.'));
    document.body.appendChild(s);
  });
}

const money = (n) => inr(n).replace('₹', '₹');
const EMPTY = Object.fromEntries(ADDRESS_FIELDS.map((k) => [k, '']));

export default function OrderPanel({ products }) {
  const router = useRouter();
  const formRef = useRef(null);
  const [productId, setProductId] = useState((products.find((p) => p.pack_size === 24) || products[0])?.id);
  const [mode, setMode] = useState('once'); // once | subscribe
  const [interval, setInterval_] = useState(30);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // checkout step: 'pack' (choose) -> 'address' (confirm delivery details, then pay)
  const [step, setStep] = useState('pack');
  const [addr, setAddr] = useState(EMPTY);
  const [editing, setEditing] = useState(false);
  const [fieldErr, setFieldErr] = useState({});

  const product = useMemo(() => products.find((p) => p.id === productId) || products[0], [products, productId]);
  const canSubscribe = !!product?.sub_price_inr && (product.sub_intervals || []).length > 0;
  const effectiveMode = mode === 'subscribe' && canSubscribe ? 'subscribe' : 'once';
  const q = quote(product, { mode: effectiveMode, qty });
  const once = quote(product, { mode: 'once', qty: 1 });
  const sub = canSubscribe ? quote(product, { mode: 'subscribe', qty: 1 }) : null;

  // If the chosen pack doesn't offer the selected interval, fall back to its first one.
  const allowedIntervals = product?.sub_intervals || [];
  const activeInterval = allowedIntervals.includes(interval) ? interval : (allowedIntervals[0] ?? interval);

  function scrollToPanel() {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Step 1 -> 2: make sure the customer is signed in, load their saved address. */
  async function startCheckout(e) {
    e.preventDefault();
    if (!q || busy) return;
    setError('');
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/signin?next=' + encodeURIComponent('/#buy')); return; }
      const { data: p } = await supabase.from('profiles').select('full_name, phone, address_line, city, pincode').eq('id', user.id).maybeSingle();
      const saved = normalizeAddress({ ...EMPTY, ...(p || {}) });
      if (!saved.full_name && user.user_metadata?.full_name) saved.full_name = user.user_metadata.full_name;
      setAddr(saved);
      setEditing(!isCompleteAddress(saved));
      setFieldErr({});
      setStep('address');
      setTimeout(scrollToPanel, 50);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function setField(k, v) {
    setAddr((a) => ({ ...a, [k]: v }));
    if (fieldErr[k]) setFieldErr((f) => ({ ...f, [k]: undefined }));
  }

  /** Step 2: validate the address, create the order (server saves the address) and open Razorpay. */
  async function pay(e) {
    e.preventDefault();
    if (!q || busy) return;
    const errs = validateAddress(addr);
    if (Object.keys(errs).length) { setFieldErr(errs); setEditing(true); return; }
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/razorpay/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.id, qty, mode: effectiveMode, interval_days: activeInterval, address: normalizeAddress(addr) }),
      });
      const data = await res.json();
      if (res.status === 401) { router.push('/signin?next=' + encodeURIComponent('/#buy')); return; }
      if (!res.ok) {
        if (data.field) { setFieldErr({ [data.field]: data.error }); setEditing(true); }
        throw new Error(data.error || 'Could not start checkout.');
      }
      await loadCheckout();
      const rzp = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        order_id: data.order_id,
        name: 'Transform',
        description: data.description,
        image: '/assets/logo.png',
        prefill: data.prefill,
        notes: data.notes,
        theme: { color: '#11089B' },
        modal: { ondismiss: () => { setBusy(false); setError('Payment cancelled. Your pack is still here when you are ready.'); } },
        handler: async (resp) => {
          try {
            const v = await fetch('/api/razorpay/verify', {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp),
            });
            const vd = await v.json();
            if (!v.ok || !vd.success) throw new Error(vd.error || 'Payment could not be verified.');
            router.push('/dashboard?paid=' + vd.order_id);
            router.refresh();
          } catch (err) {
            setBusy(false);
            setError(err.message + ' If money was deducted, email info@drinktransform.com with your payment ID ' + resp.razorpay_payment_id + '.');
          }
        },
      });
      rzp.on('payment.failed', (r) => {
        setBusy(false);
        setError(r?.error?.description || 'Payment failed. Please try another method.');
      });
      rzp.open();
    } catch (err) {
      setBusy(false);
      setError(err.message);
    }
  }

  const field = (k, label, props = {}) => (
    <label className={fieldErr[k] ? 'bad' : ''}>
      {label}
      <input
        name={k}
        value={addr[k]}
        onChange={(e) => setField(k, e.target.value)}
        aria-invalid={fieldErr[k] ? 'true' : undefined}
        {...props}
      />
      {fieldErr[k] && <small>{fieldErr[k]}</small>}
    </label>
  );

  const summary = q && (
    <div className="summary">
      <div><span>{product.name} × {qty}</span><b>{money(q.subtotal)}</b></div>
      <div className="muted"><span>MRP {money(q.mrp * qty)} · you save</span><b>{money(q.saving * qty)}</b></div>
      <div><span>Delivery</span><b>{q.shipping ? money(q.shipping) : 'Free'}</b></div>
      <div className="total"><span>{effectiveMode === 'subscribe' ? 'Charged today & each delivery' : 'Total'}</span><b>{money(q.total)}</b></div>
      <small>Prices include GST. Pack and subscription prices can&apos;t be combined with coupon codes.</small>
    </div>
  );

  if (step === 'address') {
    return (
      <form ref={formRef} className="order" id="packform" noValidate aria-label="Delivery details" onSubmit={pay}>
        <p className="k">Checkout · step 2 of 2</p>
        <h2 className="rv">Delivery details</h2>
        <p className="lead">Where should we send your {product.name}? We&apos;ll save this to your account for next time.</p>

        <div className="addr">
          {editing ? (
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

        {summary}

        <button type="submit" className="btn lg" disabled={!q || busy}>
          {busy ? 'Opening secure checkout…' : `Pay ${money(q.total)} securely`}
        </button>
        {error && <p className="note err" role="alert">{error}</p>}
        <button type="button" className="back" onClick={() => { setStep('pack'); setError(''); setTimeout(scrollToPanel, 50); }}>← Change pack or quantity</button>
        <p className="fine">Secure payments by Razorpay · UPI, cards, net banking, wallets</p>
      </form>
    );
  }

  return (
    <form ref={formRef} className="order" id="packform" noValidate aria-label="Order Transform" onSubmit={startCheckout}>
      <p className="k">Performance energy · Citrus Blue · MRP {money(MRP_PER_CAN)} per can</p>
      <h2 className="rv">Choose your pack</h2>
      <p className="lead">Citrus Blue, 330 ml, zero sugar. Pick a pack size for your training routine.</p>
      <fieldset className="packs">
        <legend>Pack size</legend>
        {products.map((p) => {
          const pq = quote(p, { mode: 'once', qty: 1 });
          return (
            <label key={p.id} className={p.badge ? 'best' : ''}>
              <input type="radio" name="pack" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
              <span>
                {p.badge && <em className="badge">{p.badge}</em>}
                <b>{p.pack_size}</b>
                <i>cans</i>
                {pq && <strong>{money(pq.price)}</strong>}
                {pq && pq.saving > 0 && <small>Save {money(pq.saving)}</small>}
              </span>
            </label>
          );
        })}
      </fieldset>

      {once && (
        <div className={`modes ${canSubscribe ? '' : 'single'}`} role="radiogroup" aria-label="Purchase type">
          <label className={effectiveMode === 'once' ? 'on' : ''}>
            <input type="radio" name="mode" value="once" checked={effectiveMode === 'once'} onChange={() => setMode('once')} />
            <span className="mt">One-time purchase</span>
            <span className="mp">{money(once.price)}</span>
            <span className="ms">{money(once.perCan)} per can · save {money(once.saving)} vs MRP</span>
          </label>
          {canSubscribe && sub && (
            <label className={effectiveMode === 'subscribe' ? 'on' : ''}>
              <input type="radio" name="mode" value="subscribe" checked={effectiveMode === 'subscribe'} onChange={() => setMode('subscribe')} />
              <span className="mt">Subscribe &amp; save{product.pack_size === 24 ? ' · Best value' : ''}</span>
              <span className="mp">{money(sub.price)} <u>/ delivery</u></span>
              <span className="ms">{money(sub.perCan)} per can · save {money(sub.saving)} vs MRP</span>
            </label>
          )}
        </div>
      )}

      {effectiveMode === 'subscribe' && (
        <div className="freq">
          <span>Delivery frequency</span>
          <div className="seg">
            {(product.sub_intervals || []).map((d) => (
              <button type="button" key={d} className={activeInterval === d ? 'on' : ''} onClick={() => setInterval_(d)}>{INTERVAL_LABEL[d] || `Every ${d} days`}</button>
            ))}
          </div>
        </div>
      )}

      <div className="qty-row">
        <span>Quantity{effectiveMode === 'subscribe' ? ' per delivery' : ''}</span>
        <div className="qty">
          <button type="button" aria-label="Decrease" onClick={() => setQty((v) => Math.max(1, v - 1))} disabled={qty <= 1}>−</button>
          <b>{qty}</b>
          <button type="button" aria-label="Increase" onClick={() => setQty((v) => Math.min(20, v + 1))} disabled={qty >= 20}>+</button>
        </div>
      </div>

      {q ? summary : (
        <div className="price">
          <span>Price per pack</span>
          <b>To be confirmed</b>
          <small>Final prices and checkout will be added when delivery and payment are ready.</small>
        </div>
      )}

      {effectiveMode === 'subscribe' && (
        <p className="terms">
          Billed {INTERVAL_LABEL[activeInterval]?.toLowerCase() || `every ${activeInterval} days`} at {money(q.total)} per delivery. We&apos;ll show your next delivery date and amount in your account and email a reminder before each renewal. Skip, pause, change frequency or cancel any time from your account — no lock-in.
        </p>
      )}

      <button type="submit" className="btn lg" disabled={!q || busy}>
        {busy ? 'One moment…' : !q ? 'Coming soon' : effectiveMode === 'subscribe' ? `Subscribe · ${money(q.total)}` : `Buy now · ${money(q.total)}`}
      </button>
      {error && <p className="note err" role="alert">{error}</p>}
      <p className="fine">Next: delivery address, then secure payment by Razorpay · UPI, cards, net banking, wallets</p>
    </form>
  );
}
