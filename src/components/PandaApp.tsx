import { lazy, Suspense } from 'react';
import { ClientOnly, useNavigate } from '@tanstack/react-router';
import { findScreen } from '@/lib/panda-screens';

const Marketplace = lazy(() => {
  const screen = findScreen('PandaMarketplace-Brick18-PRODUCTION');
  if (!screen) throw new Error('The marketplace assembly is missing.');
  return screen.load();
});

// PandaMarket is the only active launch surface. Future-sector source is preserved outside src.
export function PandaApp() {
  const navigate = useNavigate();
  const loading = <p role="status">Loading PandaMarket…</p>;
  return <ClientOnly fallback={loading}><Suspense fallback={loading}>
    <Marketplace onOpenSeller={() => { void navigate({ to: '/seller' }); }} />
  </Suspense></ClientOnly>;
}
