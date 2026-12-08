import { MarketCatalog } from '@/components/market/MarketCatalog';
import { lazy, Suspense, useState } from 'react';
import { ClientOnly, useNavigate } from '@tanstack/react-router';
import { findScreen } from '@/lib/panda-screens';

const Marketplace = lazy(() => {
  const screen = findScreen('PandaMarketplace-Brick18-PRODUCTION');
  if (!screen) throw new Error('The marketplace assembly is missing.');
  return screen.load();
});

// PandaMarket is the only active launch surface. Future-sector source is preserved outside src.
export function PandaApp() {
  const [catalog, setCatalog] = useState(false);
  const navigate = useNavigate();
  const loading = <p role="status">Loading PandaMarket…</p>;
  if (catalog) return <><button onClick={() => setCatalog(false)}>Back to full PandaMarket</button><MarketCatalog /></>;
  return <ClientOnly fallback={loading}><Suspense fallback={loading}>
    <Marketplace onOpenCatalog={() => setCatalog(true)} onOpenSeller={() => { void navigate({ to: '/seller' }); }} />
  </Suspense></ClientOnly>;
}
