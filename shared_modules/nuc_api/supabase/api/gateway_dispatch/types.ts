import type { SupabaseClient } from '@supabase/supabase-js'

export type CachedServiceRoleClient = {
  supabaseUrl: string
  serviceRoleKey: string
  client: SupabaseClient
}
