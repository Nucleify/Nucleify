import { getRouterParam, type H3Event, setResponseStatus } from 'h3'

import { dispatchSupabaseApiGateway, parseApiSlug } from '../../../../shared_modules/nuc_api/supabase/api/gateway_dispatch'
import type { ApiContext } from '../nuc_server'
import { GATEWAY_READY_RESPONSE, TEST_RESPONSE } from './constants'
import { ok } from './ok'
import { resolveSupabaseClient } from './resolve_supabase_client'

export async function handleApiGatewayEvent(event: H3Event): Promise<unknown> {
  const segments = parseApiSlug(getRouterParam(event, 'slug'))
  if (segments.length === 0) return GATEWAY_READY_RESPONSE
  if (segments[0] === 'test') return TEST_RESPONSE

  const supabase = resolveSupabaseClient(event)
  const method = (event.method || 'GET').toUpperCase()

  const ctx: ApiContext = { event, method, segments, supabase, ok }
  const result = await dispatchSupabaseApiGateway(ctx)
  if (result.status && result.status !== 200 && event.node?.res) {
    setResponseStatus(event, result.status)
  }
  return result.body
}
