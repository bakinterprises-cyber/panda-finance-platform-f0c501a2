import { createFileRoute, Link } from '@tanstack/react-router';
import { SellerWorkspace } from '@/components/market/SellerWorkspace';
import { getSellerWorkspace } from '@/lib/market.functions';

export const Route = createFileRoute('/_authenticated/seller')({
  loader: ({ context }) => context.queryClient.ensureQueryData({ queryKey: ['seller-workspace', context.sellerUserId], queryFn: () => getSellerWorkspace() }),
  component: SellerWorkspace,
  pendingComponent: () => <main className="market-page market-loading">Loading your stores…</main>,
  errorComponent: () => <main className="market-page market-loading"><h1>Your stores could not load</h1><p>Please refresh or sign in again.</p><Link to="/auth">Sign in</Link></main>,
  notFoundComponent: () => <main className="market-page market-loading">Store workspace not found.</main>,
  head: () => ({ meta: [
    { title: 'My stores — PandaMarket' }, { name: 'description', content: 'Manage your PandaMarket storefronts and listings.' },
    { property: 'og:title', content: 'My stores — PandaMarket' }, { property: 'og:description', content: 'Your seller workspace.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
});
