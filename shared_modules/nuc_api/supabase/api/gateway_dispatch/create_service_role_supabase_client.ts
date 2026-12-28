import { type SupabaseClient } from '@supabase/supabase-js'

import { getServiceRoleSupabaseClient } from './get_service_role_supabase_client'

export function createServiceRoleSupabaseClient(): SupabaseClient {
  const supabaseUrl = String(
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      process.env.NUXT_PUBLIC_SUPABASE_URL ||
      ''
  )
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '')

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing Supabase server config: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.'
    )
  }

  return getServiceRoleSupabaseClient(supabaseUrl, serviceRoleKey)
}
