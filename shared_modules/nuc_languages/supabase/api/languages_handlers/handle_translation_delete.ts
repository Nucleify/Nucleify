import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { segId, useApiStatus } from 'nuc_api'

export async function handleTranslationDelete(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const id = segId(ctx, 1)
  if (!id) return null
  const { error } = await ctx.supabase
    .from('translations')
    .delete()
    .eq('id', id)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'ok', ctx, data: { message: 'Deleted' } })
}
