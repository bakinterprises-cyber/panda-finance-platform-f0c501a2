import { useState } from 'react';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useRouteContext } from '@tanstack/react-router';
import { createStore, createListing, getSellerWorkspace, setPublication, updateListingInventory } from '@/lib/market.functions';
import { parseTzsMinor, formatTzs } from '@/lib/market.schemas';
import { MarketHeader } from './MarketHeader';

export function SellerWorkspace() {
  const { sellerUserId } = useRouteContext({ from: '/_authenticated' });
  const client = useQueryClient();
  const load = useServerFn(getSellerWorkspace);
  const saveStore = useServerFn(createStore);
  const saveListing = useServerFn(createListing);
  const publish = useServerFn(setPublication);
  const updateInventory = useServerFn(updateListingInventory);
  const { data } = useSuspenseQuery({ queryKey: ['seller-workspace', sellerUserId], queryFn: () => load() });
  const [message, setMessage] = useState('');
  const refresh = () => { void client.invalidateQueries({ queryKey: ['seller-workspace'] }); void client.invalidateQueries({ queryKey: ['market-catalog'] }); };
  const storeMutation = useMutation({ mutationFn: saveStore, onSuccess: () => { setMessage('Store saved as a draft. Publish it when you are ready.'); refresh(); } });
  const listingMutation = useMutation({ mutationFn: saveListing, onSuccess: () => { setMessage('Listing saved as a draft. Publish both your store and listing to appear in discovery.'); refresh(); } });
  const publication = useMutation({ mutationFn: publish, onSuccess: () => { setMessage('Publication updated.'); refresh(); } });
  const inventoryMutation = useMutation({ mutationFn: updateInventory,
    onSuccess: () => { setMessage('Price and available stock saved.'); refresh(); },
    onError: () => refresh(),
  });
  const error = storeMutation.error ?? listingMutation.error ?? publication.error ?? inventoryMutation.error;
  return <div className="market-page"><MarketHeader /><main className="market-main market-workspace">
    <span className="market-eyebrow">YOUR BUSINESS, YOUR SPACE</span><h1>My stores</h1>
    <p className="market-caption">Panda ID: {data.profile.panda_id}. This identifies your account; it is not a wallet or bank account.</p>
    {message && <p role="status" className="market-notice">{message}</p>}
    {error && <p role="alert" className="market-error">{error instanceof Error ? error.message : 'The change could not be saved.'}</p>}
    <section className="market-workspace-grid">
      <form className="market-form" onSubmit={(event) => {
        event.preventDefault(); const form = new FormData(event.currentTarget);
        storeMutation.mutate({ data: { name: String(form.get('name')), store_type: String(form.get('store_type')) as 'cloud_duka', description: String(form.get('description')), region: String(form.get('region')), ward: String(form.get('ward')) } });
      }}>
        <h2>Open a store</h2><p>Start with a private draft. Do not publish your home address or personal documents.</p>
        <label>Store name<input name="name" required minLength={2} maxLength={100} /></label>
        <label>Business type<select name="store_type"><option value="cloud_duka">Cloud Duka · home-based seller</option><option value="retail">Retail shop</option><option value="restaurant">Restaurant / food vendor</option><option value="hotel">Hotel / lodge</option><option value="wholesale">Wholesale supplier</option><option value="services">Services</option></select></label>
        <label>Region<input name="region" required minLength={2} maxLength={100} placeholder="Dar es Salaam" /></label>
        <label>Ward<input name="ward" required minLength={2} maxLength={100} placeholder="Mwenge" /></label>
        <label>About your business<textarea name="description" maxLength={2000} /></label>
        <button className="market-primary" disabled={storeMutation.isPending}>{storeMutation.isPending ? 'Saving store…' : 'Save store draft'}</button>
      </form>
      <div className="market-form"><h2>Your storefronts</h2>{!data.stores.length && <p>You have no stores yet. Create your first Cloud Duka here.</p>}
        {data.stores.map((store) => <article className="market-owned-item" key={store.id}><h3>{store.name}</h3><p>{store.ward} · {store.region} · {store.status}</p><button className="market-secondary" disabled={publication.isPending} onClick={() => publication.mutate({ data: { id: store.id, kind: 'store', status: store.status === 'published' ? 'draft' : 'published' } })}>{store.status === 'published' ? 'Unpublish' : 'Publish'} {store.name}</button></article>)}
      </div>
    </section>
    {data.stores.length > 0 && <section className="market-workspace-grid">
      <form className="market-form" onSubmit={(event) => {
        event.preventDefault(); const form = new FormData(event.currentTarget);
        try { listingMutation.mutate({ data: { store_id: String(form.get('store_id')), title: String(form.get('title')), description: String(form.get('description')), category_id: String(form.get('category_id')) as 'produce', unit: String(form.get('unit')), stock_count: Number(form.get('stock_count')), price_minor: parseTzsMinor(String(form.get('price'))) } }); }
        catch (e) { setMessage(e instanceof Error ? e.message : 'Check your price.'); }
      }}>
        <h2>Add a listing</h2><label>Store<select name="store_id">{data.stores.map((store) => <option key={store.id} value={store.id}>{store.name}</option>)}</select></label>
        <label>Listing title<input name="title" required minLength={2} maxLength={120} /></label>
        <label>Category<select name="category_id"><option value="produce">Food & produce</option><option value="retail">Shops & goods</option><option value="restaurant">Restaurants</option><option value="hospitality">Hotels & lodges</option><option value="wholesale">Wholesale & suppliers</option><option value="services">Services</option></select></label>
        <label>Price (TZS)<input name="price" required inputMode="decimal" pattern="[0-9]+(\.[0-9]{1,2})?" placeholder="15000" /></label>
        <label>Price unit<input name="unit" required maxLength={30} defaultValue="item" /></label>
        <label>Available quantity<input name="stock_count" required type="number" min={0} max={2147483647} step={1} defaultValue={1} /></label>
        <label>Listing description<textarea name="description" maxLength={3000} /></label>
        <button className="market-primary" disabled={listingMutation.isPending}>{listingMutation.isPending ? 'Saving listing…' : 'Save listing draft'}</button>
      </form>
      <div className="market-form"><h2>Your listings</h2>{!data.listings.length && <p>Add your first product or service listing.</p>}{data.listings.map((listing) => <article className="market-owned-item" key={listing.id}>
        <h3>{listing.title}</h3><p>{formatTzs(listing.price_minor)} / {listing.unit} · {listing.status}</p>
        <p>{listing.stock_count === 0 ? 'Out of stock' : `${listing.stock_count} available`}</p>
        <form key={`${listing.stock_count}-${listing.price_minor}`} className="market-inventory-form" onSubmit={event => {
          event.preventDefault(); const form = new FormData(event.currentTarget);
          try { inventoryMutation.mutate({ data: { id: listing.id,
            price_minor: parseTzsMinor(String(form.get('price'))), stock_count: Number(form.get('stock_count')),
            expected_stock_count: listing.stock_count, expected_price_minor: listing.price_minor,
          } }); } catch (e) { setMessage(e instanceof Error ? e.message : 'Check your price.'); }
        }}>
          <label>Price for {listing.title} (TZS)<input name="price" required inputMode="decimal" pattern="[0-9]+(\.[0-9]{1,2})?" defaultValue={(listing.price_minor / 100).toFixed(2)} /></label>
          <label>Stock for {listing.title}<input name="stock_count" required type="number" min={0} max={2147483647} step={1} defaultValue={listing.stock_count} /></label>
          <button className="market-secondary" disabled={inventoryMutation.isPending}>Save inventory for {listing.title}</button>
        </form>
        <button className="market-secondary" disabled={publication.isPending} onClick={() => publication.mutate({ data: { id: listing.id, kind: 'listing', status: listing.status === 'published' ? 'draft' : 'published' } })}>{listing.status === 'published' ? 'Unpublish' : 'Publish'} {listing.title}</button>
      </article>)}</div>
    </section>}
  </main></div>;
}
