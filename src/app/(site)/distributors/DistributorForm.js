'use client';

import { useActionState } from 'react';
import { sendEnquiry } from './actions';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Chandigarh', 'Puducherry', 'Other'];
const TYPES = ['Distributor', 'Wholesaler / stockist', 'Retail store', 'Supermarket / chain', 'Gym / fitness centre', 'Online seller', 'Other'];
const VOLUMES = ['Under 50 cases a month', '50 to 200 cases a month', '200 to 500 cases a month', '500+ cases a month', 'Not sure yet'];

export default function DistributorForm() {
  const [state, action, pending] = useActionState(sendEnquiry, null);
  if (state?.ok) {
    return (
      <div className="sent" role="status">
        <h3>Enquiry received</h3>
        <p>Your reference is <b>{state.ref}</b>. Our trade team will reply within two working days with a pack sheet and pricing. A copy has been sent to your email.</p>
        <p className="muted small">Need to add something? Write to <a href="mailto:info@drinktransform.com">info@drinktransform.com</a> quoting your reference.</p>
      </div>
    );
  }
  return (
    <form action={action} className="form dist-form">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <div className="row2">
        <label>Business name<input name="company" required placeholder="Your company or store" autoComplete="organization" /></label>
        <label>Contact person<input name="contact_name" required placeholder="Full name" autoComplete="name" /></label>
      </div>
      <div className="row2">
        <label>Email<input name="email" type="email" required placeholder="you@company.com" autoComplete="email" /></label>
        <label>Phone<input name="phone" inputMode="tel" required placeholder="+91" autoComplete="tel" /></label>
      </div>
      <div className="row2">
        <label>City<input name="city" required placeholder="City" autoComplete="address-level2" /></label>
        <label>State
          <select name="state" defaultValue="">
            <option value="">Choose state</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <div className="row2">
        <label>Business type
          <select name="business_type" required defaultValue="">
            <option value="" disabled>Choose one</option>
            {TYPES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Expected monthly volume
          <select name="volume" defaultValue="">
            <option value="">Choose one</option>
            {VOLUMES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <div className="row2">
        <label><span>Coverage area <span className="opt">(optional)</span></span><input name="coverage" placeholder="Areas, districts or cities you serve" /></label>
        <label><span>GSTIN <span className="opt">(optional)</span></span><input name="gstin" placeholder="15-character GST number" autoComplete="off" /></label>
      </div>
      <label><span>Brands you currently carry <span className="opt">(optional)</span></span><input name="brands" placeholder="Beverage or nutrition brands in your portfolio" /></label>
      <label><span>Anything else <span className="opt">(optional)</span></span><textarea name="message" rows={5} placeholder="Outlets, reach, timelines, questions" /></label>
      <div className="actions">
        <button className="btn lg" type="submit" disabled={pending}>{pending ? 'Sending…' : 'Send enquiry'}</button>
        {state?.error && <span className="note err">{state.error}</span>}
      </div>
      <p className="muted small">We use these details only to reply to your enquiry. See our <a href="/privacy">privacy policy</a>.</p>
    </form>
  );
}
