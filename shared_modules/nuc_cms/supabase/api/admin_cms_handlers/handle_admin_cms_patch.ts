import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiBody,
  apiError,
  decodeSeg,
  fromSupabaseError,
  readJsonBody,
} from 'nuc_api'

export async function handleAdminCmsPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['PATCH', 'PUT'].includes(ctx.method) ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'cms'
  ) {
    return null
  }

  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const slug = decodeSeg(ctx.segments[2] || '')
  if (!slug) return apiError(400, 'slug required')

  const query = getQuery(ctx.event)
  const locale = String(query.locale ?? 'en').trim() || 'en'
  const body = await readJsonBody(ctx)

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (body.title !== undefined) patch.title = String(body.title ?? '').trim()
  if (body.body !== undefined) patch.body = String(body.body ?? '')
  if (body.status !== undefined) {
    const status = String(body.status)
    if (status !== 'draft' && status !== 'published') {
      return apiError(400, 'status must be draft or published')
    }
    patch.status = status
  }

  const { data, error } = await ctx.supabase
    .from('cms_entries')
    .update(patch)
    .eq('slug', slug)
    .eq('locale', locale)
    .select('id, slug, locale, title, body, status, updated_at, created_at')
    .maybeSingle()
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Entry not found')
  return apiBody({ data })
}
