import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, Link } from '@tanstack/react-router';
import { MapPin, Store, ArrowUpRight, Search, Package } from 'lucide-react';
import { catalogQueryOptions } from '@/lib/market.queries';
import { formatTzs } from '@/lib/market.schemas';
import { MarketHeader } from './MarketHeader';

const route = getRouteApi('/');
export function MarketCatalog() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { data } = useSuspenseQuery(catalogQueryOptions(search));
  return <div className="market-page">
    <MarketHeader />
    <main className="market-main">
      <section className="market-intro">
        <div className="market-eyebrow"><span /> TANZANIA · MARKETPLACE FOUNDATION</div>
        <h1>Your next great find.<br /><em>Just around the corner.</em></h1>
        <p>Find a fish seller in your ward, discover local shops, or connect with suppliers in another region.</p>
        <Link className="market-primary" to="/seller">Open your Cloud Duka <ArrowUpRight size={18} /></Link>
      </section>
      <section aria-labelledby="discovery-title" className="market-discovery">
        <div className="market-section-heading"><div><span className="market-eyebrow">LOCAL PEOPLE. REAL OPPORTUNITIES.</span><h2 id="discovery-title">Discover your market</h2></div><span className="market-caption">Published listings only</span></div>
        <form key={`${search.q}-${search.ward}`} className="market-search" onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          void navigate({ to: '.', search: (previous) => ({ ...previous, q: String(form.get('q') ?? '').trim().slice(0,100), ward: String(form.get('ward') ?? '').trim().slice(0,100) }) });
        }}>
          <label><Search size={18} /><span className="sr-only">Find products</span><input name="q" placeholder="Fish, vegetables, shops…" defaultValue={search.q} maxLength={100} /></label>
          <label><MapPin size={18} /><span className="sr-only">Ward or neighborhood</span><input name="ward" placeholder="Ward, e.g. Mwenge" defaultValue={search.ward} maxLength={100} /></label>
          <button className="market-primary" type="submit">Find nearby</button>
        </form>
        <div className="market-categories" aria-label="Listing categories">
          <Link from="/" to="/" search={(previous) => ({ ...previous, category: '' })} className={!search.category ? 'selected' : ''}>All categories</Link>
          {data.categories.map((category) => <Link key={category.id} from="/" to="/" search={(previous) => ({ ...previous, category: category.id })} className={search.category === category.id ? 'selected' : ''}>{category.label}</Link>)}
        </div>
        {data.listings.length ? <div className="market-listings">{data.listings.map((listing) => <article className="market-listing" key={listing.id}>
          <div className="market-listing-icon"><Package size={30} /></div>
          <span className="market-caption">{listing.stores.ward} · {listing.stores.region}</span>
          <h3>{listing.title}</h3><p>{listing.description}</p><strong>{formatTzs(listing.price_minor)} <small>/ {listing.unit}</small></strong>
          <div className="market-listing-footer"><Store size={15} />{listing.stores.name}<span>{listing.stock_count} available</span></div>
          <p className="market-caption">Discovery listing only. Ordering and chat are not yet available.</p>
        </article>)}</div> : <div className="market-empty">
          <div className="market-empty-symbol"><Store size={32} /></div>
          <h3>{search.q || search.ward || search.category ? 'No matching listings yet' : 'Your neighborhood market starts here'}</h3>
          <p>{search.q || search.ward || search.category ? 'Try another ward or category. Listings appear after sellers publish them.' : 'No sellers have published listings yet. Be one of the first to open a store and showcase what you offer.'}</p>
          <Link to="/seller" className="market-secondary">Create your first store <ArrowUpRight size={16} /></Link>
        </div>}
      </section>
      <section className="market-values">
        <article><span>01 / NEIGHBORHOODS</span><h3>Find it closer.</h3><p>Search by ward without sharing your exact home location. No GPS permission is required.</p></article>
        <article><span>02 / EVERY BUSINESS</span><h3>No shop? No problem.</h3><p>A home seller, restaurant, lodge or wholesale supplier can create their own storefront.</p></article>
        <article><span>03 / CLEAR BOUNDARIES</span><h3>Discovery comes first.</h3><p>PandaMarket does not hold funds or provide escrow. Advanced commerce features are still in development.</p></article>
      </section>
      <footer className="market-footer"><span>PandaMarket · Part of the Panda Finance vision</span><Link to="/screens">Review marketplace design previews</Link></footer>
    </main>
  </div>;
}
