import type { SupabaseClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import { gatewayUserFromJwt } from './gateway_user_from_jwt'
import type { GatewayListScope } from './types'

export async function resolveGatewayListScope(
  supabase: SupabaseClient,
  event: H3Event
): Promise<GatewayListScope | { error: string; status: number }> {
  const r = await gatewayUserFromJwt(supabase, event)
  if ('error' in r) return r
  return { mode: 'all' }
}
