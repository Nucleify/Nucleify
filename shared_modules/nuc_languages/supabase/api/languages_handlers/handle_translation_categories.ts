import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { segLocale, useApiStatus } from 'nuc_api'

import { categoryPrefixFromKey } from './category_prefix_from_key'

export async function handleTranslationCategories(
  ctx: ApiContext
): Promise<ApiHandlerResult | null> {
  const locale = segLocale(ctx)!
  const { data, error } = await ctx.supabase
    .from('translations')
    .select('key')
    .eq('locale', locale)
  if (error) return useApiStatus({ kind: 'supabase', supabase: error })
  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    const key = String((row as { key?: string }).key ?? '')
    if (!key) continue
    const cat = categoryPrefixFromKey(key)
    counts.set(cat, (counts.get(cat) ?? 0) + 1)
  }
  return useApiStatus({
    kind: 'ok',
    ctx,
    data: [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  })
}
