CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 panda_id text NOT NULL UNIQUE DEFAULT ('PND-TZ-' || upper(replace(gen_random_uuid()::text, '-', ''))),
 display_name text NOT NULL DEFAULT '',
 avatar_url text,
 preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en','sw')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_url, preferred_language) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_read_own ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE FUNCTION public.create_panda_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 INSERT INTO public.profiles(id) VALUES (NEW.id) ON CONFLICT (id) DO NOTHING;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.create_panda_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER panda_profile_on_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_panda_profile();

CREATE TABLE public.market_categories (
 id text PRIMARY KEY,
 label text NOT NULL
);
GRANT SELECT ON public.market_categories TO anon, authenticated;
GRANT ALL ON public.market_categories TO service_role;
ALTER TABLE public.market_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY categories_public ON public.market_categories FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.market_categories(id,label) VALUES ('produce','Food & produce'), ('retail','Shops & goods'), ('restaurant','Restaurants'), ('hospitality','Hotels & lodges'), ('wholesale','Wholesale & suppliers'), ('services','Services');

CREATE TABLE public.stores (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
 store_type text NOT NULL CHECK (store_type IN ('cloud_duka','retail','restaurant','hotel','wholesale','services')),
 description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
 region text NOT NULL CHECK (char_length(region) BETWEEN 2 AND 100),
 ward text NOT NULL CHECK (char_length(ward) BETWEEN 2 AND 100),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.stores TO anon, authenticated;
GRANT INSERT ON public.stores TO authenticated;
GRANT UPDATE (name, store_type, description, region, ward, status) ON public.stores TO authenticated;
GRANT ALL ON public.stores TO service_role;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY stores_public ON public.stores FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY stores_owner_read ON public.stores FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY stores_owner_insert ON public.stores FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY stores_owner_update ON public.stores FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE INDEX stores_owner_idx ON public.stores(owner_id);
CREATE INDEX stores_discovery_idx ON public.stores(status, region, ward);

CREATE TABLE public.listings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
 category_id text NOT NULL REFERENCES public.market_categories(id),
 title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 120),
 description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 3000),
 price_minor bigint NOT NULL CHECK (price_minor BETWEEN 0 AND 1000000000000),
 currency text NOT NULL DEFAULT 'TZS' CHECK (currency = 'TZS'),
 unit text NOT NULL DEFAULT 'item' CHECK (char_length(unit) BETWEEN 1 AND 30),
 stock_count integer NOT NULL DEFAULT 0 CHECK (stock_count >= 0),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT INSERT ON public.listings TO authenticated;
GRANT UPDATE (category_id,title,description,price_minor,unit,stock_count,status) ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY listings_public ON public.listings FOR SELECT TO anon, authenticated USING (status = 'published' AND EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.status = 'published'));
CREATE POLICY listings_owner_read ON public.listings FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.owner_id = auth.uid()));
CREATE POLICY listings_owner_insert ON public.listings FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.owner_id = auth.uid()));
CREATE POLICY listings_owner_update ON public.listings FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.owner_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND s.owner_id = auth.uid()));
CREATE INDEX listings_store_idx ON public.listings(store_id);
CREATE INDEX listings_category_idx ON public.listings(category_id,status,created_at DESC);
COMMENT ON TABLE public.listings IS 'PandaMarket discovery catalog. Prices in integer TZS minor units; not a payment or escrow ledger.';