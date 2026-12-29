import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'
import { getAdminConfig } from 'nuc_cms'

export async function handleAdminCollectionsList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'collections'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.read')
  if (!gate.ok)
    return useApiStatus({
      kind: 'error',
      status: gate.status,
      error: gate.error,
    })
  return useApiStatus({
    kind: 'body',
    body: {
      data: getAdminConfig().collections.map((c) => ({
        slug: c.slug,
        labels: c.labels,
      })),
    },
  })
}
