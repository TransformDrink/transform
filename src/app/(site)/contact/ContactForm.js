'use client';

import { useActionState } from 'react';
import { sendMessage } from './actions';

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, null);
  if (state?.ok) {
    return (
      <div className="sent">
        <h3>Message sent</h3>
        <p>Thanks — we'll get back to you at the email you gave, usually within one working day.</p>
      </div>
    );
  }
  return (
    <form action={action} className="form">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <div className="row2">
        <label>Name<input name="name" required placeholder="Your name" /></label>
        <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
      </div>
      <div className="row2">
        <label><span>Phone <span className="opt">(optional)</span></span><input name="phone" inputMode="tel" placeholder="+91" /></label>
        <label>Topic
          <select name="subject" defaultValue="">
            <option value="">Choose one</option>
            <option>Order or delivery</option>
            <option>Subscription</option>
            <option>Product question</option>
            <option>Wholesale / gyms / events</option>
            <option>Transform Athletes</option>
            <option>Something else</option>
          </select>
        </label>
      </div>
      <label>Message<textarea name="message" required rows={6} placeholder="How can we help?" /></label>
      <div className="actions">
        <button className="btn lg" type="submit" disabled={pending}>{pending ? 'Sending…' : 'Send message'}</button>
        {state?.error && <span className="note err">{state.error}</span>}
      </div>
    </form>
  );
}
