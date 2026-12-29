import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { nowIso, readJsonBody, segId, useApiStatus } from 'nuc_api'
import { formatRowsResponseTimestamps } from 'nuc_server'

export async function handleTranslationPatch(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const id = segId(ctx, 1)
  if (!id) return null
  const body = await readJsonBody(ctx)
  const patch: Record<string, unknown> = { updated_at: nowIso() }
  if (
    body &&
    typeof body === 'object' &&
    !Array.isArray(body) &&
    'value' in body
  )
    patch.value = (body as Record<string, unknown>).value
  const { data, error } = await ctx.supabase
    .from('translations')
    .update(patch)
    .eq('id', id)
    .select('*')
    .maybeSingle()
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  if (!data)
    return useApiStatus({
      kind: 'error',
      status: 404,
      error: 'Translation not found',
    })
  return useApiStatus({
    kind: 'ok',
    ctx,
    data: formatRowsResponseTimestamps([data])[0],
  })
}
