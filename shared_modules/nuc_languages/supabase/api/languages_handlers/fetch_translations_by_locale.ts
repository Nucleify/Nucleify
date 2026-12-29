import type { ApiContext } from 'nuc_api'

export async function fetchTranslationsByLocale(
  supabase: ApiContext['supabase'],
  locale: string
): Promise<{
  rows: Record<string, unknown>[]
  error: { message: string } | null
}> {
  const pageSize = 1000
  const rows: Record<string, unknown>[] = []
  let from = 0
  while (true) {
    const to = from + pageSize - 1
    const { data, error } = await supabase
      .from('translations')
      .select('*')
      .eq('locale', locale)
      .order('id', { ascending: true })
      .range(from, to)
    if (error) return { rows: [], error }
    const chunk = (data ?? []) as Record<string, unknown>[]
    if (chunk.length === 0) break
    rows.push(...chunk)
    if (chunk.length < pageSize) break
    from += pageSize
  }
  return { rows, error: null }
}
