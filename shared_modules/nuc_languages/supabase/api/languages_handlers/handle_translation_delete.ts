import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiOk, fromSupabaseError, segId } from 'nuc_api'

export async function handleTranslationDelete(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const id = segId(ctx, 1)
  if (!id) return null
  const { error } = await ctx.supabase
    .from('translations')
    .delete()
    .eq('id', id)
  if (error) return fromSupabaseError(error)
  return apiOk(ctx, { message: 'Deleted' })
}
