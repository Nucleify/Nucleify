import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getBrowserAuthLock } from '@shared_modules'
import { publicConfig } from './public_config'

/** Cookie-backed browser client — session survives SSR + hard refresh. */
export function createAdminBrowserClient(): SupabaseClient {
  const { supabaseUrl, supabaseKey } = publicConfig()
  return createBrowserClient(supabaseUrl, supabaseKey, {
    auth: { lock: getBrowserAuthLock() },
  })
}
