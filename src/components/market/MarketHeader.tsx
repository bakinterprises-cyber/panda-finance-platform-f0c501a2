import { Link, useHydrated, useNavigate, useRouter } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function MarketHeader() {
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const router = useRouter();
  const client = useQueryClient();
  const session = useQuery({ queryKey: ['market-session'], queryFn: async () => (await supabase.auth.getUser()).data.user, enabled: hydrated, staleTime: 60_000 });
  async function signOut() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    await router.invalidate();
    await navigate({ to: '/', search: { q: '', ward: '', category: '' }, replace: true });
  }
  return <header className="market-header">
    <Link to="/" search={{ q: '', ward: '', category: '' }} className="market-wordmark">Panda<span>Market</span><small>Closer to your community.</small></Link>
    <nav aria-label="PandaMarket navigation" className="market-nav">
      <Link to="/" search={{ q: '', ward: '', category: '' }}>Discover</Link>
      <Link to="/seller">My stores</Link>
      {session.data ? <button type="button" onClick={signOut}>Sign out</button> : <Link to="/auth">Sign in</Link>}
    </nav>
  </header>;
}
