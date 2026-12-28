import { supabaseApiGatewayHandlers } from './constants'
import { defaultOk } from './default_ok'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function dispatchSupabaseApiGateway(
  ctx: ApiContext
): Promise<{ status: number; body: unknown }> {
  const ok = ctx.ok ?? defaultOk
  const gatewayCtx: ApiContext = { ...ctx, ok }
  const { segments } = gatewayCtx

  if (segments.length === 0) {
    return { status: 200, body: ok({ message: 'Supabase API gateway ready.' }) }
  }
  if (segments[0] === 'test') {
    return { status: 200, body: { message: 'Hello World' } }
  }

  for (const handler of supabaseApiGatewayHandlers) {
    const result: ApiHandlerResult = await handler(gatewayCtx)
    if (!result.handled) continue
    return { status: result.status ?? 200, body: result.body }
  }

  return { status: 404, body: { error: 'Not found' } }
}
