import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiBody, apiError, fromSupabaseError } from 'nuc_api'
import { recordCmsActivity } from 'nuc_cms'

export async function handleAdminSchedulePromote(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'POST' ||
    ctx.segments.length !== 3 ||
    ctx.segments[1] !== 'cms' ||
    ctx.segments[2] !== 'promote-scheduled'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.publish')
  if (!gate.ok) return apiError(gate.status, gate.error)

  const now = new Date().toISOString()
  const { data, error } = await ctx.supabase
    .from('cms_documents')
    .update({ status: 'published', updated_at: now })
    .eq('status', 'scheduled')
    .lte('published_at', now)
    .select('id, slug, collection_slug')
  if (error) return fromSupabaseError(error)
  for (const row of data ?? []) {
    await recordCmsActivity(ctx.supabase, {
      actorId: userId,
      action: 'schedule.promote',
      entityId: row.id,
      meta: { slug: row.slug, collection: row.collection_slug },
    })
  }
  return apiBody({ data: { promoted: data?.length ?? 0, items: data ?? [] } })
}
