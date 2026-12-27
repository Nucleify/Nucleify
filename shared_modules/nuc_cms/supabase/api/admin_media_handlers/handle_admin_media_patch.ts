import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  decodeSeg,
  fromSupabaseError,
  readJsonBody,
} from 'nuc_api'

import { MEDIA_SELECT } from './constants'

export async function handleAdminMediaPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['PATCH', 'PUT'].includes(ctx.method) ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'media'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'media.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const id = decodeSeg(ctx.segments[2] || '')
  if (!id) return apiError(400, 'id required')
  const body = await readJsonBody(ctx)
  const patch: Record<string, unknown> = {}
  if (body.alt !== undefined) patch.alt = String(body.alt ?? '')
  if (body.caption !== undefined) patch.caption = String(body.caption ?? '')
  if (body.folder !== undefined) patch.folder = String(body.folder ?? '').trim()
  if (body.filename !== undefined)
    patch.filename = String(body.filename ?? '').trim()
  if (body.public_url !== undefined || body.publicUrl !== undefined) {
    patch.public_url = String(body.public_url ?? body.publicUrl ?? '')
  }

  const { data, error } = await ctx.supabase
    .from('cms_media')
    .update(patch)
    .eq('id', id)
    .select(MEDIA_SELECT)
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Media not found')
  return apiBody({ data })
}
