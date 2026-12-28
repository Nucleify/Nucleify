import { type SupabaseClient } from '@supabase/supabase-js'

import { writeBrowserSlot } from './write_browser_slot'

/**
 * Register a pre-built browser client (e.g. `@supabase/ssr` cookie client for admin).
 * Replaces any prior singleton so `getSupabaseAccessToken` / `apiRequest` share the session.
 */
export function setBrowserSupabaseClient(
  client: SupabaseClient,
  config: { supabaseUrl: string; supabaseKey: string }
): void {
  if (typeof window === 'undefined') return
  writeBrowserSlot({
    client,
    supabaseUrl: config.supabaseUrl,
    supabaseKey: config.supabaseKey,
  })
}
