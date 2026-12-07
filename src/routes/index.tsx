import { createFileRoute, Link } from '@tanstack/react-router';
import { PandaApp } from '@/components/PandaApp';
import { catalogQueryOptions } from '@/lib/market.queries';

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s['q'] === 'string' ? s['q'].slice(0,100) : '',
    ward: typeof s['ward'] === 'string' ? s['ward'].slice(0,100) : '',
    category: typeof s['category'] === 'string' ? s['category'].slice(0,50) : '',
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(catalogQueryOptions(deps)),
  component: PandaApp,
  pendingComponent: () => <main className="market-page market-loading">Loading your market…</main>,
  errorComponent: () => <main className="market-page market-loading"><h1>The market could not load</h1><p>Please refresh and try again.</p><Link to="/auth">Sign in</Link></main>,
  notFoundComponent: () => <main className="market-page market-loading">Market not found.</main>,
  head: () => ({ meta: [
    { title: 'PandaMarket — Discover your neighborhood market' },
    { name: 'description', content: 'Discover nearby businesses and suppliers across Tanzania. Open your own Cloud Duka on PandaMarket.' },
    { property: 'og:title', content: 'PandaMarket — Closer to your community' },
    { property: 'og:description', content: 'Local discovery, home-based sellers, restaurants, hotels and wholesale suppliers in Tanzania.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
});
