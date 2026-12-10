import { createFileRoute, Link } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MarketHeader } from '@/components/market/MarketHeader';

export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [
    { title: 'Reset password — PandaMarket' }, { name: 'description', content: 'Set a new PandaMarket password using your recovery link.' },
    { property: 'og:title', content: 'Reset password — PandaMarket' }, { property: 'og:description', content: 'Recover your account securely.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  component: ResetPasswordPage,
});
function ResetPasswordPage() {
  const client = useQueryClient();
  const [ready, setReady] = useState(() => client.getQueryData(['panda-recovery']) === true);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const fromLink = params.get('type') === 'recovery' || client.getQueryData(['panda-recovery']) === true;
    if (fromLink) void supabase.auth.getUser().then(({ data }) => setReady(!!data.user));
  }, [client]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    if (password !== String(form.get('confirm'))) { setMessage('The passwords do not match.'); setBusy(false); return; }
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage('Could not update your password. Request a fresh recovery link.');
    else { client.removeQueries({ queryKey: ['panda-recovery'] }); setDone(true); setMessage('Your password has been updated.'); }
  }
  return <div className="panda-account-page"><MarketHeader /><main className="market-auth"><section className="panda-account-form"><h1>Reset your password</h1>{done ? <><p role="status">{message}</p><Link className="panda-account-primary" to="/seller">Go to my stores</Link></> : ready ? <form onSubmit={submit}><label>New password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label><label>Confirm new password<input name="confirm" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>{message && <p role="alert">{message}</p>}<button className="panda-account-primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></form> : <><p>Open the password-reset link from your email to continue.</p><Link className="market-secondary" to="/auth">Request a reset link</Link></>}</section></main></div>;
}
