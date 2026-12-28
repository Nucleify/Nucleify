import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiOk, fromSupabaseError, readJsonBody } from 'nuc_api'

export async function handleTranslationBatch(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const body = await readJsonBody(ctx)
  const rows = Array.isArray(body.items) ? body.items : []
  const { data, error } = await ctx.supabase
    .from('translations')
    .upsert(rows, { onConflict: 'id' })
    .select('*')
  if (error) return fromSupabaseError(error, 400)
  return apiOk(ctx, data || [])
}
