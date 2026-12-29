'use client';

import { useActionState } from 'react';
import { adminSignIn } from '@/app/auth/actions';

/** Standalone HQ sign-in screen, rendered by the admin layout whenever nobody is signed in. */
export default function AdminLogin() {
  const [state, action, pending] = useActionState(adminSignIn, { error: '' });
  return (
    <div className="hq-login">
      <form action={action} className="hq-login-card" aria-label="Admin sign-in">
        <div className="brand">
          <img src="/assets/logo.png" alt="" width="28" height="28" />
          <b>Transform</b><span>HQ</span>
        </div>
        <h1>Sign in</h1>
        <p>Admin access only. Use the email and password of an HQ account.</p>
        <label htmlFor="hq-email">Email</label>
        <input id="hq-email" name="email" type="email" required autoComplete="username" autoFocus placeholder="you@drinktransform.com" />
        <label htmlFor="hq-password">Password</label>
        <input id="hq-password" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" />
        <button type="submit" className="go" disabled={pending}>{pending ? 'Checking…' : 'Open HQ'}</button>
        {state?.error && <p className="err" role="alert">{state.error}</p>}
      </form>
    </div>
  );
}
