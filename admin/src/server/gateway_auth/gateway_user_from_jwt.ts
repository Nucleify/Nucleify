import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

import { resolveGatewayUserFromAccessToken } from '../../../../shared_modules/nuc_api/supabase/api/gateway_jwt'
import { gatewayBearerJwt } from './gateway_bearer_jwt'

export async function gatewayUserFromJwt(
  supabase: SupabaseClient,
  event: H3Event
): Promise<{ user: User } | { error: string; status: number }> {
  const jwt = gatewayBearerJwt(event)
  if (!jwt) return { error: 'Missing authorization token', status: 401 }
  return resolveGatewayUserFromAccessToken(supabase, jwt)
}
