import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { catalogSearchSchema, storeSchema, listingSchema, publishSchema, inventoryUpdateSchema } from './market.schemas';

export const getCatalog = createServerFn({ method: 'GET' })
  .inputValidator((data) => catalogSearchSchema.parse(data))
  .handler(async ({ data }) => {
    const { publicMarketClient } = await import('./market.server');
    const client = publicMarketClient();
    let query = client.from('listings').select('id,title,description,price_minor,unit,stock_count,category_id,stores!inner(id,name,region,ward,status)')
      .eq('status', 'published').eq('stores.status', 'published').order('created_at', { ascending: false }).limit(60);
    if (data.q) query = query.ilike('title', `%${data.q.replace(/[\\%_]/g, '')}%`);
    if (data.ward) query = query.ilike('stores.ward', data.ward.replace(/[\\%_]/g, ''));
    if (data.category) query = query.eq('category_id', data.category);
    const [listings, categories] = await Promise.all([query, client.from('market_categories').select('id,label').order('label')]);
    if (listings.error || categories.error) throw new Error('The catalog could not load. Please try again.');
    return { listings: listings.data ?? [], categories: categories.data ?? [] };
  });

export const getSellerWorkspace = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, stores] = await Promise.all([
      context.supabase.from('profiles').select('panda_id,display_name').eq('id', context.userId).single(),
      context.supabase.from('stores').select('*').eq('owner_id', context.userId).order('created_at', { ascending: false }),
    ]);
    if (profile.error || stores.error) throw new Error('Your seller workspace could not load.');
    const ids = (stores.data ?? []).map((s) => s.id);
    const listings = ids.length ? await context.supabase.from('listings').select('*').in('store_id', ids).order('created_at', { ascending: false }) : { data: [], error: null };
    if (listings.error) throw new Error('Your listings could not load.');
    return { profile: profile.data, stores: stores.data ?? [], listings: listings.data ?? [] };
  });

export const createStore = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => storeSchema.parse(data))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from('stores').insert({ ...data, owner_id: context.userId, status: 'draft' }).select('id').single();
    if (result.error) throw new Error('Your store could not be saved. Please try again.');
    return result.data;
  });
export const createListing = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => listingSchema.parse(data))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from('listings').insert({ ...data, status: 'draft' }).select('id').single();
    if (result.error) throw new Error('Your listing could not be saved. Check that you own the selected store.');
    return result.data;
  });
export const setPublication = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => publishSchema.parse(data))
  .handler(async ({ data, context }) => {
    const table = data.kind === 'store' ? 'stores' : 'listings';
    const result = await context.supabase.from(table).update({ status: data.status }).eq('id', data.id).select('id').single();
    if (result.error) throw new Error('This item could not be updated. Only its owner can publish it.');
    return result.data;
  });

export const updateListingInventory = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => inventoryUpdateSchema.parse(data))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from('listings')
      .update({ stock_count: data.stock_count, price_minor: data.price_minor })
      .eq('id', data.id)
      .eq('stock_count', data.expected_stock_count)
      .eq('price_minor', data.expected_price_minor)
      .select('id').single();
    if (result.error) throw new Error('This listing changed or could not be updated. Refresh your listings and try again.');
    return result.data;
  });
