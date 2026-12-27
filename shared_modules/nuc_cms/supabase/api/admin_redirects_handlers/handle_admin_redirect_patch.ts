import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  decodeSeg,
  fromSupabaseError,
  readJsonBody,
} from 'nuc_api'

import { REDIRECT_SELECT } from './constants'
import { normalizePath } from './normalize_path'

export async function handleAdminRedirectPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['PATCH', 'PUT'].includes(ctx.method) ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'redirects'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const id = decodeSeg(ctx.segments[2] || '')
  if (!id) return apiError(400, 'id required')
  const body = await readJsonBody(ctx)
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (body.from_path !== undefined || body.fromPath !== undefined) {
    const from_path = normalizePath(body.from_path ?? body.fromPath)
    if (!from_path) return apiError(400, 'from_path required')
    patch.from_path = from_path
  }
  if (body.to_path !== undefined || body.toPath !== undefined) {
    const to_path = normalizePath(body.to_path ?? body.toPath)
    if (!to_path) return apiError(400, 'to_path required')
    patch.to_path = to_path
  }
  if (body.status_code !== undefined || body.statusCode !== undefined) {
    const status_code = Number(body.status_code ?? body.statusCode)
    if (![301, 302, 307, 308].includes(status_code)) {
      return apiError(400, 'invalid status_code')
    }
    patch.status_code = status_code
  }
  if (body.enabled !== undefined) patch.enabled = Boolean(body.enabled)

  const { data, error } = await ctx.supabase
    .from('cms_redirects')
    .update(patch)
    .eq('id', id)
    .select(REDIRECT_SELECT)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Redirect not found')
  return apiBody({ data })
}
