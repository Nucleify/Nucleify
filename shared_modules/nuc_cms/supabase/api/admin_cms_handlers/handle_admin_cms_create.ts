import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { readJsonBody, useApiStatus } from 'nuc_api'

export async function handleAdminCmsCreate(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'cms'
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
  const slug = String(body.slug ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
  const locale = String(body.locale ?? 'en').trim() || 'en'
  const title = String(body.title ?? '').trim()
  const markdown = String(body.body ?? '')
  const status = String(body.status ?? 'draft')

  if (!slug)
    return useApiStatus({ kind: 'error', status: 400, error: 'slug required' })
  if (status !== 'draft' && status !== 'published') {
    return useApiStatus({
      kind: 'error',
      status: 400,
      error: 'status must be draft or published',
    })
  }

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_entries')
    .insert({
      slug,
      locale,
      title,
      body: markdown,
      status,
      updated_at: now,
    })
    .select('id, slug, locale, title, body, status, updated_at, created_at')
    .single()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data }, status: 201 })
}
