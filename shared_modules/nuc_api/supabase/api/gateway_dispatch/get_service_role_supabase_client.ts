import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { serviceRoleState } from './state'

/** Reuse one service-role client per process (JWKS cache + less setup). */
export function getServiceRoleSupabaseClient(
  supabaseUrl: string,
  serviceRoleKey: string
): SupabaseClient {
  if (
    serviceRoleState.cachedServiceRoleClient &&
    serviceRoleState.cachedServiceRoleClient.supabaseUrl === supabaseUrl &&
    serviceRoleState.cachedServiceRoleClient.serviceRoleKey === serviceRoleKey
  ) {
    return serviceRoleState.cachedServiceRoleClient.client
  }

  const client = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  serviceRoleState.cachedServiceRoleClient = {
    supabaseUrl,
    serviceRoleKey,
    client,
  }
  return client
}
