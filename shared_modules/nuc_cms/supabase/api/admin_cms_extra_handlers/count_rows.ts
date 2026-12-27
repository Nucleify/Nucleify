import type { ApiContext } from 'nuc_api'

export async function countRows(
  ctx: ApiContext,
  table: string,
  filters?: { column: string; value: string }[]
): Promise<number> {
  let q = ctx.supabase.from(table).select('id', { count: 'exact', head: true })
  for (const f of filters ?? []) {
    q = q.eq(f.column, f.value)
  }
  const { count } = await q
  return count ?? 0
}
