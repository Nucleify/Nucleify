import { getQuery } from 'h3'

import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, readJsonBody, useApiStatus } from 'nuc_api'
import { getGlobalConfig } from 'nuc_cms'

import { GLOBAL_SELECT } from './constants'
import { isPlainObject } from './is_plain_object'

export async function handleAdminGlobalPatch(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['PATCH', 'PUT', 'POST'].includes(ctx.method) ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'globals'
  ) {
    return null
  }

  const slug = decodeSeg(ctx.segments[2] || '')
  if (!getGlobalConfig(slug))
    return useApiStatus({ kind: 'error', status: 404, error: 'Unknown global' })

  const writeGate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!writeGate.ok) {
    if (slug === 'settings') {
      const settingsGate = await requirePermission(
        ctx.supabase,
        userId,
        'settings.write'
      )
      if (!settingsGate.ok) {
        return useApiStatus({
          kind: 'error',
          status: writeGate.status,
          error: writeGate.error,
        })
      }
    } else {
      return useApiStatus({
        kind: 'error',
        status: writeGate.status,
        error: writeGate.error,
      })
    }
  }

  const query = getQuery(ctx.event)
  const body = await readJsonBody(ctx)
  const locale = String(body.locale ?? query.locale ?? 'en').trim() || 'en'
  const status = String(body.status ?? 'draft')
  if (status !== 'draft' && status !== 'published') {
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'status must be draft or published',
    })
  }
  const data = isPlainObject(body.data) ? body.data : {}
  const now = new Date().toISOString()

  const { data: existing, error: findError } = await ctx.supabase
    .from('cms_global_documents')
    .select('id')
    .eq('global_slug', slug)
    .eq('locale', locale)
    .maybeSingle()
  if (findError) return useApiStatus({ kind: 'supabase', supabase: findError })

  if (existing?.id) {
    const { data: row, error } = await ctx.supabase
      .from('cms_global_documents')
      .update({ status, data, updated_at: now })
      .eq('id', existing.id)
      .select(GLOBAL_SELECT)
      .single()
    if (error) return useApiStatus({ kind: 'supabase', supabase: error })
    return useApiStatus({ kind: 'body', body: { data: row } })
  }

  const { data: row, error } = await ctx.supabase
    .from('cms_global_documents')
    .insert({
      global_slug: slug,
      locale,
      status,
      data,
      updated_at: now,
    })
    .select(GLOBAL_SELECT)
    .single()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: row }, status: 201 })
}
