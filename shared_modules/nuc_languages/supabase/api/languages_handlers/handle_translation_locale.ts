import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { segLocale, useApiStatus } from 'nuc_api'

import { fetchTranslationsByLocale } from './fetch_translations_by_locale'

export async function handleTranslationLocale(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  if (!segLocale(ctx)) return null
  const { rows, error } = await fetchTranslationsByLocale(
    ctx.supabase,
    segLocale(ctx)!
  )
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  return useApiStatus({ kind: 'ok', ctx, data: rows })
}
