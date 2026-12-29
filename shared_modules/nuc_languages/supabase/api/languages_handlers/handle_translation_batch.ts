import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { readJsonBody, useApiStatus } from 'nuc_api'

export async function handleTranslationBatch(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const body = await readJsonBody(ctx)
  const rows = Array.isArray(body.items) ? body.items : []
  const { data, error } = await ctx.supabase
    .from('translations')
    .upsert(rows, { onConflict: 'id' })
    .select('*')
  if (error)
    return useApiStatus({ kind: 'supabase', supabase: error, status: 400 })
  return useApiStatus({ kind: 'ok', ctx, data: data || [] })
}
