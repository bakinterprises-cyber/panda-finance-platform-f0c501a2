import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const getPandaIdentity = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from('profiles')
      .select('panda_id,display_name,contact_phone,preferred_language')
      .eq('id', context.userId).single();
    if (error) throw new Error('Your Panda profile could not load. Please try again.');
    return data;
  });
