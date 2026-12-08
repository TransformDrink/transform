import { Suspense } from 'react';
import SignInForm from './SignInForm';

export const metadata = { title: 'Sign in | Transform' };

export default function SignInPage() {
  return (
    <section className="auth">
      <div className="auth-card">
        <img className="auth-logo" src="/assets/logo.png" alt="" />
        <h1>Sign in to Transform</h1>
        <p className="muted">Track orders, manage your subscription and keep your details in one place.</p>
        <Suspense fallback={null}>
          <SignInForm />
        </Suspense>
      </div>
    </section>
  );
}
