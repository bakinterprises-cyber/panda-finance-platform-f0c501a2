ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS contact_phone text;
COMMENT ON COLUMN public.profiles.contact_phone IS 'Owner-only contact number; collection does not imply SMS or national identity verification.';
CREATE OR REPLACE FUNCTION public.create_panda_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 INSERT INTO public.profiles(id, display_name, preferred_language, contact_phone)
 VALUES (NEW.id, left(trim(coalesce(NEW.raw_user_meta_data->>'display_name','')),100),
 CASE WHEN NEW.raw_user_meta_data->>'preferred_language' = 'sw' THEN 'sw' ELSE 'en' END,
 CASE WHEN NEW.raw_user_meta_data->>'contact_phone' ~ '^\+255[67][0-9]{8}$' THEN NEW.raw_user_meta_data->>'contact_phone' ELSE NULL END)
 ON CONFLICT (id) DO NOTHING;
 RETURN NEW;
END;
$$;