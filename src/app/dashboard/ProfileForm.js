'use client';

import { useActionState } from 'react';
import { updateProfile } from './actions';

export default function ProfileForm({ profile, email }) {
  const [state, action, pending] = useActionState(async (_prev, formData) => {
    const res = await updateProfile(formData);
    return res?.error ? { error: res.error } : { ok: true };
  }, null);

  return (
    <form action={action} className="form">
      <div className="row2">
        <label>Full name<input name="full_name" defaultValue={profile?.full_name || ''} placeholder="Your name" /></label>
        <label>Phone<input name="phone" defaultValue={profile?.phone || ''} placeholder="+91" inputMode="tel" /></label>
      </div>
      <label>Email<input value={email} readOnly disabled /></label>
      <label>Address<input name="address_line" defaultValue={profile?.address_line || ''} placeholder="House, street, area" /></label>
      <div className="row2">
        <label>City<input name="city" defaultValue={profile?.city || ''} placeholder="Ahmedabad" /></label>
        <label>PIN code<input name="pincode" defaultValue={profile?.pincode || ''} placeholder="380054" inputMode="numeric" maxLength={6} /></label>
      </div>
      <div className="actions">
        <button className="btn" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button>
        {state?.ok && <span className="note ok">Saved</span>}
        {state?.error && <span className="note err">{state.error}</span>}
      </div>
    </form>
  );
}
