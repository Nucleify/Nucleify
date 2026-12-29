import { requireGatewayUser } from './require_gateway_user'

import type { ApiContext, ApiHandlerResult } from '../../../types/context'

export async function withGatewayUser(
  ctx: ApiContext,
  fn: (ctx: ApiContext, userId: string) => Promise<ApiHandlerResult>
): Promise<ApiHandlerResult> {
  const auth = await requireGatewayUser(ctx)
  if ('handled' in auth) return auth
  return fn(ctx, String(auth.user.id).trim())
}
