import type { SupabaseClient } from '@supabase/supabase-js'

export const supabaseClientCache: { client: SupabaseClient | null } = {
  client: null,
}
