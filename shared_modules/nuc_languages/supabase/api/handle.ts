import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { dispatchRoutes, useApiStatus } from 'nuc_api'

import { translationRoutes } from './languages_routes'

export async function handleLanguagesApi(
  ctx: ApiContext
): Promise<ApiHandlerResult> {
  if (ctx.segments[0] !== 'translations') return useApiStatus()
  const result = await dispatchRoutes(translationRoutes, ctx)
  return result ?? useApiStatus(405)
}
