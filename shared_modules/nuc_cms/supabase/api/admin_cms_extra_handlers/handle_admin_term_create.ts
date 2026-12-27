import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError, readJsonBody } from 'nuc_api'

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
  if (!gate.ok) return apiError(gate.status, gate.error)
  const body = await readJsonBody(ctx)
  const taxonomy = String(body.taxonomy ?? 'category').trim()
  const name = String(body.name ?? '').trim()
  const slug = String(body.slug ?? name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
  const locale = String(body.locale ?? 'en').trim() || 'en'
  if (!name || !slug) return apiError(400, 'name and slug required')
  const { data, error } = await ctx.supabase
    .from('cms_terms')
    .insert({ taxonomy, name, slug, locale })
    .select('id, taxonomy, slug, name, locale')
    .single()
  if (error) return fromSupabaseError(error)
  return apiBody({ data }, 201)
}
