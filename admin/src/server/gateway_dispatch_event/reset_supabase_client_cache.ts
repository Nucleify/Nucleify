import { supabaseClientCache } from './supabase_client_cache'

export function _resetSupabaseClientCache(): void {
  supabaseClientCache.client = null
}
