import type { SupabaseClient } from '@supabase/supabase-js'
import { createError, type H3Event } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

import { getServiceRoleSupabaseClient } from '../../../../shared_modules/nuc_api/supabase/api/gateway_dispatch'
import { ensureServerEnv } from '../../../../shared_modules/nuc_api/supabase/api/server_env'
import { CONFIG_MISSING_ERROR } from './constants'
import { supabaseClientCache } from './supabase_client_cache'

export function resolveSupabaseClient(event: H3Event): SupabaseClient {
  ensureServerEnv()

  const config = useRuntimeConfig(event)
  const supabaseUrl = String(
    config.public?.supabaseUrl || process.env.SUPABASE_URL || ''
  )
  const serviceRoleKey = String(
    config.supabaseServiceRoleKey || process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  )
  if (!supabaseUrl || !serviceRoleKey) {
    supabaseClientCache.client = null
    throw createError(CONFIG_MISSING_ERROR)
  }

  // Expose service-role key to server helpers (e.g. preview token HMAC) on CF Workers.
  if (typeof process !== 'undefined' && process.env && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    process.env.SUPABASE_SERVICE_ROLE_KEY = serviceRoleKey
  }

  if (supabaseClientCache.client) {
    return supabaseClientCache.client
  }

  const client = getServiceRoleSupabaseClient(supabaseUrl, serviceRoleKey)
  supabaseClientCache.client = client
  return client
}
