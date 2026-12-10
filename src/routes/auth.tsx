import { createFileRoute, Link } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { destinationAfterSignup, pandaSignupSchema } from '@/lib/panda-identity';

export const Route = createFileRoute('/auth')({
  validateSearch: (s: Record<string, unknown>): { language?: 'en' | 'sw'; mode?: 'signup' | 'signin' } => ({
    ...(s['language'] === 'sw' ? { language: 'sw' } : {}),
    ...(s['mode'] === 'signup' ? { mode: 'signup' } : {}),
  }),
  head: () => ({ meta: [
    { title: 'Your account — Panda' }, { name: 'description', content: 'One Panda account to buy, sell, host and grow your business.' },
    { property: 'og:title', content: 'Your account — Panda' }, { property: 'og:description', content: 'Discover your opportunities with Panda.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AuthPage,
});
function AuthPage() {
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  const client = useQueryClient();
  const [language, setLanguage] = useState<'en' | 'sw'>(search.language ?? 'en');
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(search.mode ?? 'signin');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const sw = language === 'sw';
  function changeMode(next: typeof mode) { setMode(next); setMessage(''); setError(''); }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    try {
      if (mode === 'reset') {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setMessage(sw ? 'Ikiwa akaunti ipo, kiungo cha kubadilisha nenosiri kimeombwa. Angalia barua pepe yako.' : 'If an account exists, a reset link has been requested. Check your inbox and spam folder.');
      } else if (mode === 'signup') {
        const input = pandaSignupSchema.safeParse({ email, password, display_name: form.get('display_name'), contact_phone: form.get('contact_phone'), preferred_language: language });
        if (!input.success) { setError(sw ? 'Angalia jina, namba ya simu, barua pepe na nenosiri lako.' : 'Check your name, Tanzanian mobile number, email and password.'); return; }
        const result = await supabase.auth.signUp({ email: input.data.email, password, options: {
          emailRedirectTo: window.location.origin,
          data: { display_name: input.data.display_name, contact_phone: input.data.contact_phone, preferred_language: language },
        } });
        if (result.error) throw result.error;
        if (destinationAfterSignup(!!result.data.session) === 'market') {
          await client.invalidateQueries({ queryKey: ['market-session'] });
          await navigate({ to: '/', search: { q: '', ward: '', category: '' } });
        } else setMessage(sw ? 'Thibitisha akaunti kupitia barua pepe yako. Bado hujaingia mpaka uthibitishe.' : 'Check your email to confirm your account. You are not signed in until you confirm.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        await client.invalidateQueries({ queryKey: ['market-session'] });
        await navigate({ to: '/', search: { q: '', ward: '', category: '' } });
      }
    } catch { setError(sw ? 'Ombi halijakamilika. Angalia taarifa zako na uthibitisho wa barua pepe, au jaribu tena.' : 'Could not complete the request. Check your details and email confirmation, or try again.'); }
    finally { setBusy(false); }
  }
  return <main className="panda-account-page" lang={language}>
    <div className="panda-account-top"><Link to="/" search={{ q: '', ward: '', category: '' }}>← {sw ? 'Panda' : 'Back to Panda'}</Link><select aria-label="Language / Lugha" value={language} onChange={e => setLanguage(e.target.value === 'sw' ? 'sw' : 'en')}><option value="en">English</option><option value="sw">Kiswahili</option></select></div>
    <div className="panda-account-intro"><span className="panda-account-kicker">PANDA</span><h1>{mode === 'signup' ? (sw ? 'Fursa zako zinaanza hapa' : 'Your possibilities start here') : mode === 'reset' ? (sw ? 'Badilisha nenosiri' : 'Reset your password') : (sw ? 'Karibu tena' : 'Welcome back')}</h1><p>{sw ? 'Akaunti moja. Nunua, uza, karibisha wageni na kuza biashara.' : 'One account. Buy, sell, host and grow your business.'}</p></div>
    <form className="panda-account-form" onSubmit={submit}>
      {mode === 'signup' && <><label>{sw ? 'Jina lako' : 'Your name'}<input name="display_name" required minLength={2} maxLength={100} autoComplete="name" /></label><label>{sw ? 'Namba ya simu' : 'Mobile number'}<input name="contact_phone" type="tel" required autoComplete="tel" placeholder="0712 345 678" maxLength={25} /></label><p className="panda-account-note">{sw ? 'Simu ni ya mawasiliano; bado haijathibitishwa kwa SMS.' : 'Collected for contact; not yet verified by SMS.'}</p></>}
      <label>{sw ? 'Barua pepe' : 'Email address'}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      {mode !== 'reset' && <label>{sw ? 'Nenosiri' : 'Password'}<input name="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} /></label>}
      {message && <p role="status" className="panda-account-notice">{message}</p>}{error && <p role="alert" className="panda-account-error">{error}</p>}
      <button className="panda-account-primary" disabled={busy}>{busy ? (sw ? 'Subiri…' : 'Please wait…') : mode === 'signup' ? (sw ? 'Fungua akaunti' : 'Create account') : mode === 'reset' ? (sw ? 'Tuma kiungo' : 'Send reset link') : (sw ? 'Ingia' : 'Sign in')}</button>
      <button type="button" className="panda-account-link" onClick={() => changeMode(mode === 'signup' ? 'signin' : 'signup')}>{mode === 'signup' ? (sw ? 'Una akaunti? Ingia' : 'Already have an account? Sign in') : (sw ? 'Mpya hapa? Fungua akaunti' : 'New here? Create an account')}</button>
      {mode !== 'reset' && <button type="button" className="panda-account-link" onClick={() => changeMode('reset')}>{sw ? 'Umesahau nenosiri?' : 'Forgot password?'}</button>}
    </form>
    <p className="panda-account-footer">{sw ? 'Unaweza kufanya shughuli mbalimbali bila kufungua akaunti nyingine.' : 'Move between opportunities without creating another account.'}</p>
  </main>;
}
