import { getQuery } from 'h3'

import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { useApiStatus } from 'nuc_api'
import { formatRowsResponseTimestamps } from 'nuc_server'

import { buildTranslationSearchFilter } from './build_translation_search_filter'
import { sanitizeCategoryFilter } from './sanitize_category_filter'

export async function handleTranslationList(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const query = getQuery(ctx.event)
  const locale =
    String(query.locale ?? 'en')
      .trim()
      .slice(0, 16) || 'en'
  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1)
  const perPage = Math.min(
    200,
    Math.max(1, parseInt(String(query.per_page ?? '100'), 10) || 100)
  )
  const category = sanitizeCategoryFilter(String(query.category ?? '').trim())
  const searchFilter = buildTranslationSearchFilter(String(query.search ?? ''))

  let q = ctx.supabase
    .from('translations')
    .select('*', { count: 'exact' })
    .eq('locale', locale)
  if (category) q = q.or(`key.eq.${category},key.ilike.${category}-%`)
  if (searchFilter) q = q.or(searchFilter)

  const from = (page - 1) * perPage
  const { data, error, count } = await q
    .order('key', { ascending: true })
    .range(from, from + perPage - 1)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })

  const total = count ?? 0
  return useApiStatus({
    kind: 'ok',
    ctx,
    data: {
      data: formatRowsResponseTimestamps((data ?? []) as unknown[]),
      current_page: page,
      last_page: Math.max(1, Math.ceil(total / perPage)),
      total,
    },
  })
}
