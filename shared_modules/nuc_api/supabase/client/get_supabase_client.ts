import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { getBrowserAuthLock } from './get_browser_auth_lock'
import { readBrowserSlot } from './read_browser_slot'
import { resolveSupabaseConfig } from './resolve_supabase_config'
import { writeBrowserSlot } from './write_browser_slot'

export function getSupabaseClient(): SupabaseClient {
  const { supabaseUrl, supabaseKey } = resolveSupabaseConfig()

  if (typeof window !== 'undefined') {
    const existing = readBrowserSlot()
    if (
      existing &&
      existing.supabaseUrl === supabaseUrl &&
      existing.supabaseKey === supabaseKey
    ) {
      return existing.client
    }

    const client = createClient(supabaseUrl, supabaseKey, {
      auth: { lock: getBrowserAuthLock() },
    })
    writeBrowserSlot({ client, supabaseUrl, supabaseKey })
    return client
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
