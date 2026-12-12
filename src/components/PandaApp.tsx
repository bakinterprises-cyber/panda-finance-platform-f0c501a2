import { lazy, Suspense, useCallback, useState } from 'react';
import { ClientOnly, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { findScreen } from '@/lib/panda-screens';
import { supabase } from '@/integrations/supabase/client';
import { entryAfterSession } from '@/lib/panda-identity';
import { getPandaIdentity } from '@/lib/panda-identity.functions';
import { catalogQueryOptions } from '@/lib/market.queries';

const marketRoute = getRouteApi('/');

const loadScreen = (slug: string) => lazy(() => {
  const screen = findScreen(slug);
  if (!screen) throw new Error(`Missing Panda screen: ${slug}`);
  return screen.load();
});
const Marketplace = loadScreen('PandaMarketplace-Brick18-PRODUCTION');
const Splash = loadScreen('PandaAuth-AUTH1-Splash');
const Onboarding = loadScreen('PandaAuth-AUTH2-Onboarding');

export function PandaApp() {
  return <ClientOnly fallback={<p role="status">Opening Panda…</p>}><Suspense fallback={<p role="status">Opening Panda…</p>}><PandaEntry /></Suspense></ClientOnly>;
}
function PandaEntry() {
  const navigate = useNavigate();
  const search = marketRoute.useSearch();
  const marketNavigate = marketRoute.useNavigate();
  const catalog = useSuspenseQuery(catalogQueryOptions(search));
  const client = useQueryClient();
  const fetchIdentity = useServerFn(getPandaIdentity);
  const [stage, setStage] = useState<'splash' | 'onboarding' | 'market'>('splash');
  const [language, setLanguage] = useState<'en' | 'sw'>('en');
  const [signOutError, setSignOutError] = useState('');
  const user = useQuery({ queryKey: ['market-session'], queryFn: async () => (await supabase.auth.getUser()).data.user, retry: false, staleTime: 60_000 });
  const identity = useQuery({ queryKey: ['panda-identity', user.data?.id], queryFn: () => fetchIdentity(), enabled: !!user.data, retry: false });
  const checkSession = useCallback(async () => !!await client.fetchQuery({ queryKey: ['market-session'], queryFn: async () => (await supabase.auth.getUser()).data.user, staleTime: 60_000 }), [client]);
  const onReady = useCallback((kind: string) => setStage(entryAfterSession(kind === 'returning')), []);
  async function signOut() {
    setSignOutError('');
    await client.cancelQueries(); client.clear();
    const { error } = await supabase.auth.signOut();
    if (error) { setSignOutError('Could not sign out. Please try again.'); return; }
    await navigate({ to: '/auth', replace: true });
  }
  if (stage === 'splash') return <Splash checkSession={checkSession} onReady={onReady} />;
  if (stage === 'onboarding' && !user.data) return <Onboarding language={language} onLanguageChange={(value: string) => setLanguage(value === 'sw' ? 'sw' : 'en')}
    onBrowse={() => setStage('market')}
    onComplete={() => { void navigate({ to: '/auth', search: { mode: 'signup', language } }); }}
    onSkip={() => { void navigate({ to: '/auth', search: { language } }); }} />;
  const name = identity.data?.display_name || 'Panda member';
  const currentUser = user.data ? { id: user.data.id, name, initials: name.slice(0, 1).toUpperCase(), phone: identity.data?.contact_phone || '', pandaId: identity.data?.panda_id, isSeller: false, sellerName: name } : { id: null, name: 'Guest', initials: 'P', phone: '', isSeller: false, sellerName: 'Your business' };
  return <><Marketplace catalogData={catalog.data} catalogSearch={search}
    onCatalogSearch={(next: { q?: string; ward?: string; category?: string }) => { void marketNavigate({ to: ".", search: previous => ({ ...previous, ...next }) }); }} currentUser={currentUser} signedIn={!!user.data} profileError={identity.isError ? 'Your profile could not load. Please try again.' : signOutError}
    onRetryProfile={() => { void identity.refetch(); }} onSignIn={() => { void navigate({ to: '/auth' }); }} onSignOut={() => { void signOut(); }}
    onOpenSeller={() => { void navigate({ to: '/seller' }); }} /></>;
}
