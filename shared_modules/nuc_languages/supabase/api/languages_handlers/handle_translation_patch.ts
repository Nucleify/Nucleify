import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import {
  apiError,
  apiOk,
  fromSupabaseError,
  nowIso,
  readJsonBody,
  segId,
} from 'nuc_api'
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
  if (error) return fromSupabaseError(error)
  if (!data) return apiError(404, 'Translation not found')
  return apiOk(ctx, formatRowsResponseTimestamps([data])[0])
}
