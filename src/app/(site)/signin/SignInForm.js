'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignInForm() {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get('next') || '/dashboard';
  const [mode, setMode] = useState('signin'); // signin | signup
  const [email, setEmail] = useState(() => params.get('email') || '');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const NOT_HERE = 'This account cannot be used on the website.';
  const [state, setState] = useState({ busy: false, msg: '', error: params.get('error') === 'admin' ? NOT_HERE : params.get('error') ? 'Sign-in failed. Please try again.' : '' });

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function google() {
    setState({ busy: true, msg: '', error: '' });
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectTo(), queryParams: { access_type: 'offline', prompt: 'select_account' } },
    });
    if (error) setState({ busy: false, msg: '', error: error.message });
  }

  async function submit(e) {
    e.preventDefault();
    if (!email || !password) return;
    setState({ busy: true, msg: '', error: '' });
    const supabase = createClient();
    if (mode === 'signin') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return setState({ busy: false, msg: '', error: error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message });
      // HQ accounts never sign in on the storefront.
      const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle();
      if (p?.role === 'admin') { await supabase.auth.signOut(); return setState({ busy: false, msg: '', error: NOT_HERE }); }
      router.push(next);
      router.refresh();
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: redirectTo() } });
      if (error) return setState({ busy: false, msg: '', error: error.message });
      if (data.session) { router.push(next); router.refresh(); return; }
      setState({ busy: false, msg: `Account created. Check ${email} to confirm your address, then sign in.`, error: '' });
    }
  }

  async function forgot() {
    if (!email) return setState({ busy: false, msg: '', error: 'Enter your email first.' });
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` });
    setState({ busy: false, msg: error ? '' : `Password reset link sent to ${email}.`, error: error ? error.message : '' });
  }

  return (
    <div className="auth-form">
      <button type="button" className="btn google" onClick={google} disabled={state.busy}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6C12.3 13.3 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z" />
          <path fill="#FBBC05" d="M10.4 28.8A14.5 14.5 0 0 1 9.5 24c0-1.7.3-3.3.8-4.8l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.7-3.8-13.6-9.2l-7.8 6C6.5 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </button>

      <div className="or"><span>or</span></div>

      <form onSubmit={submit}>
        {mode === 'signup' && (
          <>
            <label htmlFor="name">Full name</label>
            <input id="name" type="text" required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required minLength={6} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn ghost-dark" disabled={state.busy}>
          {state.busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <div className="auth-links">
        {mode === 'signin' ? (
          <>
            <button type="button" className="linkbtn" onClick={() => { setMode('signup'); setState({ busy: false, msg: '', error: '' }); }}>New here? Create an account</button>
            <button type="button" className="linkbtn" onClick={forgot}>Forgot password?</button>
          </>
        ) : (
          <button type="button" className="linkbtn" onClick={() => { setMode('signin'); setState({ busy: false, msg: '', error: '' }); }}>Already have an account? Sign in</button>
        )}
      </div>

      {state.msg && <p className="note ok">{state.msg}</p>}
      {state.error && <p className="note err">{state.error}</p>}
      <p className="fine">By continuing you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p>
    </div>
  );
}
