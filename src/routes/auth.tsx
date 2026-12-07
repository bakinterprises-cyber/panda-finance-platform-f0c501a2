import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MarketHeader } from '@/components/market/MarketHeader';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Sign in — PandaMarket' }, { name: 'description', content: 'Create your PandaMarket account or sign in securely.' },
    { property: 'og:title', content: 'Sign in — PandaMarket' }, { property: 'og:description', content: 'Your PandaMarket account.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AuthPage,
});
function AuthPage() {
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    const password = String(form.get('password') ?? '');
    try {
      if (mode === 'reset') {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/reset-password' });
        if (result.error) throw result.error;
        setMessage('If an account exists for this email, a password-reset link has been requested. Check your inbox and spam folder.');
      } else if (mode === 'signup') {
        const result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (result.error) throw result.error;
        if (result.data.session) await navigate({ to: '/seller' });
        else setMessage('Check your email to confirm your account. You are not signed in until you confirm.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        await navigate({ to: '/seller' });
      }
    } catch { setError(mode === 'signin' ? 'Could not sign in. Check your email, password and email confirmation.' : 'The request could not be completed. Check your details or try again later.'); }
    finally { setBusy(false); }
  }
  return <div className="market-page"><MarketHeader /><main className="market-auth"><form className="market-form" onSubmit={submit}>
    <span className="market-eyebrow">ONE ACCOUNT. YOUR OPPORTUNITIES.</span>
    <h1>{mode === 'signup' ? 'Join PandaMarket' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h1>
    <p>Email sign-in is available first. Phone sign-in will follow after SMS delivery is configured.</p>
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    {mode !== 'reset' && <label>Password<input name="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} /></label>}
    {message && <p role="status" className="market-notice">{message}</p>}{error && <p role="alert" className="market-error">{error}</p>}
    <button className="market-primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}</button>
    <div className="market-form-actions"><button type="button" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); setError(''); }}>{mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}</button><button type="button" onClick={() => { setMode('reset'); setMessage(''); setError(''); }}>Forgot password?</button></div>
  </form></main></div>;
}
