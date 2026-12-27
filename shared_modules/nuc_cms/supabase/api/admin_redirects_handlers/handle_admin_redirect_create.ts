import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError, readJsonBody } from 'nuc_api'

import { REDIRECT_SELECT } from './constants'
import { normalizePath } from './normalize_path'

export async function handleAdminRedirectCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'redirects'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const body = await readJsonBody(ctx)
  const from_path = normalizePath(body.from_path ?? body.fromPath)
  const to_path = normalizePath(body.to_path ?? body.toPath)
  const status_code = Number(body.status_code ?? body.statusCode ?? 301)
  const enabled = body.enabled !== false

  if (!from_path || !to_path)
    return apiError(400, 'from_path and to_path required')
  if (![301, 302, 307, 308].includes(status_code)) {
    return apiError(400, 'invalid status_code')
  }

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_redirects')
    .insert({ from_path, to_path, status_code, enabled, updated_at: now })
    .select(REDIRECT_SELECT)
    .single()
  if (error) return fromSupabaseError(error)
  return apiBody({ data }, 201)
}
