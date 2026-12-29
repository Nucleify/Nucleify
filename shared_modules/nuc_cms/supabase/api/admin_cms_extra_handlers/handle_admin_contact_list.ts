import { requirePermission } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'

export async function handleAdminContactList(
  ctx: ApiContext,
  userId: string
): Promise<ApiHandlerResult | null> {
  if (
    ctx.method !== 'GET' ||
    ctx.segments.length !== 2 ||
    ctx.segments[1] !== 'contact'
  ) {
    return null
  }
  const gate = await requirePermission(ctx.supabase, userId, 'cms.contact.read')
  if (!gate.ok) {
    const read = await requirePermission(ctx.supabase, userId, 'cms.read')
    if (!read.ok)
      return useApiStatus({
        kind: 'error',
        status: gate.status,
        error: gate.error,
      })
  }
  const { data, error } = await ctx.supabase
    .from('cms_contact_submissions')
    .select('id, name, email, type, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'body', body: { data: data ?? [] } })
}
