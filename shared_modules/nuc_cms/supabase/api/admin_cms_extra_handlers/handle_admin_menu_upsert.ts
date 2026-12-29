import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { decodeSeg, readJsonBody, useApiStatus } from 'nuc_api'

export async function handleAdminMenuUpsert(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    !['POST', 'PUT', 'PATCH'].includes(ctx.method) ||
    ctx.segments[1] !== 'menus'
  ) {
    return null
  }
  if (ctx.segments.length !== 2 && ctx.segments.length !== 3) return null
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  const body = await readJsonBody(ctx)
  const slug = String(body.slug ?? decodeSeg(ctx.segments[2] || '')).trim()
  const locale = String(body.locale ?? 'en').trim() || 'en'
  const label = String(body.label ?? slug).trim()
  const items = Array.isArray(body.items) ? body.items : []
  if (!slug)
    return useApiStatus({ kind: 'error', status: 400, error: 'slug required' })

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_menus')
    .upsert(
      { slug, locale, label, items, updated_at: now },
      { onConflict: 'slug,locale' }
    )
    .select('id, slug, locale, label, items, updated_at')
    .single()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data } })
}
