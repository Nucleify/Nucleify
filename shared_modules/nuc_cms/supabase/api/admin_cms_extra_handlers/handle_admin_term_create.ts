import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { readJsonBody, useApiStatus } from 'nuc_api'

export async function handleAdminTermCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'terms'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.write')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  const body = await readJsonBody(ctx)
  const taxonomy = String(body.taxonomy ?? 'category').trim()
  const name = String(body.name ?? '').trim()
  const slug = String(body.slug ?? name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
  const locale = String(body.locale ?? 'en').trim() || 'en'
  if (!name || !slug)
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'name and slug required',
    })
  const { data, error } = await ctx.supabase
    .from('cms_terms')
    .insert({ taxonomy, name, slug, locale })
    .select('id, taxonomy, slug, name, locale')
    .single()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data }, status: 201 })
}
